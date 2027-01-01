const BudgetService = (() => {
    const STORAGE_KEY = 'showsuite_production_budgets';

    const DEFAULT_BUDGET_STRUCTURE = {
        totalBudget: 0,
        departments: {
            lighting: { allocated: 0, spent: 0, items: [] },
            sound: { allocated: 0, spent: 0, items: [] },
            wardrobe: { allocated: 0, spent: 0, items: [] },
            props: { allocated: 0, spent: 0, items: [] },
            set: { allocated: 0, spent: 0, items: [] },
            marketing: { allocated: 0, spent: 0, items: [] },
            venue: { allocated: 0, spent: 0, items: [] },
            cast: { allocated: 0, spent: 0, items: [] },
            crew: { allocated: 0, spent: 0, items: [] },
            other: { allocated: 0, spent: 0, items: [] }
        },
        revenue: {
            ticketSales: 0,
            donations: 0,
            grants: 0,
            sponsorships: 0,
            other: 0
        },
        notes: '',
        lastUpdated: new Date().toISOString()
    };

    // A fresh, unshared copy. A shallow copy would share `departments` and
    // `revenue` with the default, so one production's figures leaked into the
    // next new budget.
    const createDefaultBudget = () => JSON.parse(JSON.stringify(DEFAULT_BUDGET_STRUCTURE));

    // Storage guard: when the saved budget data can't be read, every save is
    // refused so a writer can never replace the real data with defaults.
    let loadFailed = false;
    let failedSaves = 0;

    const isBudgetSet = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);

    const loadBudgets = () => {
        let data;
        try {
            data = localStorage.getItem(STORAGE_KEY);
        } catch (error) {
            console.error('Error loading budgets:', error);
            loadFailed = true;
            return {};
        }
        if (data === null) {
            // First use: nothing saved yet is not a failure.
            loadFailed = false;
            return {};
        }
        try {
            const parsed = JSON.parse(data);
            if (!isBudgetSet(parsed)) {
                throw new Error('Saved budget data is not a set of budgets');
            }
            loadFailed = false;
            return parsed;
        } catch (error) {
            console.error('Error loading budgets:', error);
            loadFailed = true;
            return {};
        }
    };

    const saveBudgets = (budgets) => {
        if (loadFailed) {
            console.warn('Budget save refused: saved budget data could not be read');
            failedSaves++;
            return false;
        }
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(budgets));
            return true;
        } catch (error) {
            console.error('Error saving budgets:', error);
            failedSaves++;
            return false;
        }
    };

    const getStorageStatus = () => ({ loadFailed, failedSaves });

    // The C4 message for a save action, or null if nothing was refused.
    // Pass getStorageStatus().failedSaves taken before the action.
    const getRefusedSaveMessage = (failedSavesBefore) => {
        if (loadFailed) {
            return "Couldn't read the saved budget data, so your changes weren't saved. Nothing was changed.";
        }
        if (failedSaves > failedSavesBefore) {
            return "Couldn't save your budget changes. Nothing was changed.";
        }
        return null;
    };

    const getProductionBudget = (productionId) => {
        const budgets = loadBudgets();
        if (!budgets[productionId]) {
            budgets[productionId] = createDefaultBudget();
            saveBudgets(budgets);
        }
        return budgets[productionId];
    };

    const updateProductionBudget = (productionId, updates) => {
        const budgets = loadBudgets();
        budgets[productionId] = {
            ...(budgets[productionId] || createDefaultBudget()),
            ...updates,
            lastUpdated: new Date().toISOString()
        };
        saveBudgets(budgets);
        return budgets[productionId];
    };

    const updateDepartmentBudget = (productionId, department, updates) => {
        const budgets = loadBudgets();
        if (!budgets[productionId]) {
            budgets[productionId] = createDefaultBudget();
        }

        budgets[productionId].departments[department] = {
            ...budgets[productionId].departments[department],
            ...updates
        };

        budgets[productionId].lastUpdated = new Date().toISOString();
        saveBudgets(budgets);

        return budgets[productionId];
    };

    const addBudgetItem = (productionId, department, item) => {
        const budgets = loadBudgets();
        if (!budgets[productionId]) {
            budgets[productionId] = createDefaultBudget();
        }

        const newItem = {
            id: `item_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            description: item.description || '',
            estimatedCost: parseFloat(item.estimatedCost) || 0,
            actualCost: parseFloat(item.actualCost) || 0,
            vendor: item.vendor || '',
            status: item.status || 'planned', // planned, ordered, received, paid
            notes: item.notes || '',
            createdAt: new Date().toISOString()
        };

        if (!budgets[productionId].departments[department].items) {
            budgets[productionId].departments[department].items = [];
        }

        budgets[productionId].departments[department].items.push(newItem);

        // Recalculate spent
        const spent = budgets[productionId].departments[department].items
            .reduce((sum, i) => sum + (parseFloat(i.actualCost) || 0), 0);
        budgets[productionId].departments[department].spent = spent;

        budgets[productionId].lastUpdated = new Date().toISOString();
        saveBudgets(budgets);

        return newItem;
    };

    const updateBudgetItem = (productionId, department, itemId, updates) => {
        const budgets = loadBudgets();
        if (!budgets[productionId]?.departments[department]?.items) {
            return null;
        }

        const items = budgets[productionId].departments[department].items;
        const index = items.findIndex(i => i.id === itemId);

        if (index === -1) return null;

        items[index] = { ...items[index], ...updates };

        // Recalculate spent
        const spent = items.reduce((sum, i) => sum + (parseFloat(i.actualCost) || 0), 0);
        budgets[productionId].departments[department].spent = spent;

        budgets[productionId].lastUpdated = new Date().toISOString();
        saveBudgets(budgets);

        return items[index];
    };

    const deleteBudgetItem = (productionId, department, itemId) => {
        const budgets = loadBudgets();
        if (!budgets[productionId]?.departments[department]?.items) {
            return false;
        }

        budgets[productionId].departments[department].items =
            budgets[productionId].departments[department].items.filter(i => i.id !== itemId);

        // Recalculate spent
        const spent = budgets[productionId].departments[department].items
            .reduce((sum, i) => sum + (parseFloat(i.actualCost) || 0), 0);
        budgets[productionId].departments[department].spent = spent;

        budgets[productionId].lastUpdated = new Date().toISOString();
        saveBudgets(budgets);

        return true;
    };

    // Spent figures are worked out live from the production's scenes and line
    // items (see getSpentCents), so the Financial page and the Board Dashboard
    // agree without the Production Budget being opened first. Pass the
    // production when you have it; otherwise it's looked up by id. Reading never
    // writes the worked-out figures back to saved data.
    const calculateBudgetSummary = (productionId, production) => {
        const budget = getProductionBudget(productionId);
        const prod = production !== undefined ? production : findProduction(productionId);
        const spentCents = getSpentCents(prod, budget.departments);

        const totalAllocated = Object.values(budget.departments)
            .reduce((sum, dept) => sum + (parseFloat(dept.allocated) || 0), 0);

        const totalSpent = Object.values(spentCents)
            .reduce((sum, cents) => sum + cents, 0) / 100;

        const totalRevenue = Object.values(budget.revenue)
            .reduce((sum, val) => sum + (parseFloat(val) || 0), 0);

        const remaining = totalAllocated - totalSpent;
        const percentUsed = totalAllocated > 0 ? (totalSpent / totalAllocated) * 100 : 0;
        const netIncome = totalRevenue - totalSpent;

        return {
            totalBudget: budget.totalBudget,
            totalAllocated,
            totalSpent,
            totalRevenue,
            remaining,
            percentUsed,
            netIncome,
            isOverBudget: totalSpent > totalAllocated,
            departments: Object.entries(budget.departments).map(([name, dept]) => {
                const spent = (spentCents[name] || 0) / 100;
                return {
                    name,
                    allocated: dept.allocated || 0,
                    spent,
                    remaining: (dept.allocated || 0) - spent,
                    percentUsed: dept.allocated > 0 ? (spent / dept.allocated) * 100 : 0,
                    isOverBudget: spent > (dept.allocated || 0),
                    itemCount: dept.items?.length || 0
                };
            })
        };
    };

    const getAllProductionsBudgetSummary = () => {
        const budgets = loadBudgets();
        const productions = JSON.parse(localStorage.getItem('showsuite_productions') || '[]');

        return productions.map(prod => {
            const summary = calculateBudgetSummary(prod.id, prod);
            return {
                productionId: prod.id,
                productionTitle: prod.title,
                ...summary
            };
        });
    };

    // Scene Builder stores scenes inside acts. Older productions only have the
    // flat list, so fall back to it when the acts hold no scenes. Never both.
    const getProductionScenes = (production) => {
        const actScenes = (Array.isArray(production.acts) ? production.acts : [])
            .flatMap(act => (Array.isArray(act?.scenes) ? act.scenes : []));
        if (actScenes.length > 0) return actScenes;
        return Array.isArray(production.scenes) ? production.scenes : [];
    };

    // Whole cents, so totals are exact ($0.10 + $0.20 = $0.30).
    const toCents = (value) => Math.round((parseFloat(value) || 0) * 100);

    // The lists in one scene that hold each department's costs.
    const getSceneCostLists = (scene) => ({
        lighting: [scene.lighting?.fixtures, scene.lighting?.gels, scene.lighting?.cues],
        sound: [scene.sound?.cues, scene.sound?.music, scene.sound?.equipment],
        wardrobe: [scene.wardrobe?.costumes, scene.wardrobe?.items],
        props: [window.sceneProps ? window.sceneProps.getItems(scene) : scene.props?.items],
        set: [scene.set?.pieces, scene.set?.elements]
    });

    // An item's cost as saved. Props imported from CSV can use "Cost".
    const getItemCost = (dept, item) => {
        if (dept === 'props') return parseFloat(item?.cost) || parseFloat(item?.Cost) || 0;
        return item?.cost;
    };

    // Scene department costs, in whole cents. Reads only the scenes passed in.
    const sumSceneCostsCents = (scenes) => {
        const departmentCents = { lighting: 0, sound: 0, wardrobe: 0, props: 0, set: 0 };
        let scenesWithCosts = 0;

        scenes.forEach(scene => {
            if (!scene) return;
            let sceneHasCost = false;
            Object.entries(getSceneCostLists(scene)).forEach(([dept, lists]) => {
                lists.forEach(list => {
                    if (!Array.isArray(list)) return;
                    list.forEach(item => {
                        const cents = toCents(getItemCost(dept, item));
                        if (cents > 0) {
                            departmentCents[dept] += cents;
                            sceneHasCost = true;
                        }
                    });
                });
            });

            if (sceneHasCost) scenesWithCosts++;
        });

        return { departmentCents, scenesWithCosts };
    };

    // How many of a department's scene items there are, and how many have a
    // cost filled in ($0 counts). Reads the same lists as the spent figure, in
    // both scene shapes. Read only.
    const countItemsWithCost = (production, department) => {
        let total = 0;
        let withCost = 0;
        const scenes = production ? getProductionScenes(production) : [];
        scenes.forEach(scene => {
            if (!scene) return;
            (getSceneCostLists(scene)[department] || []).forEach(list => {
                if (!Array.isArray(list)) return;
                list.forEach(item => {
                    if (!item || typeof item !== 'object') return;
                    total++;
                    const raw = department === 'props' ? (item.cost ?? item.Cost) : item.cost;
                    if (raw !== '' && raw !== null && raw !== undefined && !isNaN(parseFloat(raw))) withCost++;
                });
            });
        });
        return { total, withCost };
    };

    // The production with this id, or null if it's missing or the saved
    // productions can't be read. Read only.
    const findProduction = (productionId) => {
        try {
            const parsed = JSON.parse(localStorage.getItem('showsuite_productions') || '[]');
            if (!Array.isArray(parsed)) return null;
            return parsed.find(p => p?.id === productionId) || null;
        } catch (error) {
            console.error('Error reading productions for budget summary:', error);
            return null;
        }
    };

    // Spent per department, in whole cents, worked out the way the Production
    // Budget shows it after its sync on open: scene costs plus the department's
    // own line items. A department with no scene costs to read (or no
    // production, or a production with no scenes) uses its saved spent.
    // Read only: never changes saved data.
    const getSpentCents = (production, departments) => {
        const depts = isBudgetSet(departments) ? departments : {};
        const scenes = production ? getProductionScenes(production) : [];
        const sceneCents = scenes.length > 0 ? sumSceneCostsCents(scenes).departmentCents : null;
        const result = {};
        Object.entries(depts).forEach(([name, dept]) => {
            if (!isBudgetSet(dept)) return;
            if (sceneCents && Object.prototype.hasOwnProperty.call(sceneCents, name)) {
                const items = Array.isArray(dept.items) ? dept.items : [];
                const itemsCents = items.reduce((sum, item) => sum + toCents(item?.actualCost), 0);
                result[name] = items.length ? itemsCents + sceneCents[name] : sceneCents[name];
            } else {
                result[name] = toCents(dept.spent);
            }
        });
        return result;
    };

    // Spent for one department, in dollars, worked out live the same way as the
    // Financial page (see getSpentCents). The department pages' budget cards use
    // it so they never lag behind. Read only: never changes saved data.
    const getDepartmentSpent = (production, departments, department) => {
        const cents = getSpentCents(production, departments)[department];
        return cents === undefined ? 0 : cents / 100;
    };

    // Returns { budget, outcome, scenesWithCosts }.
    // outcome: 'budget_unreadable' | 'production_unreadable' | 'not_found' | 'synced'
    //          | 'save_failed'
    // Both reads happen before any write; if either fails, nothing is written.
    const syncDepartmentCosts = (productionId) => {
        let productions = null;
        try {
            const parsed = JSON.parse(localStorage.getItem('showsuite_productions') || '[]');
            if (Array.isArray(parsed)) productions = parsed;
        } catch (error) {
            console.error('Error reading productions for cost sync:', error);
        }

        const budgets = loadBudgets();

        if (loadFailed) {
            return { budget: createDefaultBudget(), outcome: 'budget_unreadable', scenesWithCosts: 0 };
        }
        if (!productions) {
            return { budget: budgets[productionId] || createDefaultBudget(), outcome: 'production_unreadable', scenesWithCosts: 0 };
        }

        if (!budgets[productionId]) {
            budgets[productionId] = createDefaultBudget();
            saveBudgets(budgets);
        }

        const production = productions.find(p => p?.id === productionId);
        if (!production) {
            return { budget: budgets[productionId], outcome: 'not_found', scenesWithCosts: 0 };
        }

        const scenes = getProductionScenes(production);
        if (scenes.length === 0) {
            return { budget: budgets[productionId], outcome: 'synced', scenesWithCosts: 0 };
        }

        const { departmentCents, scenesWithCosts } = sumSceneCostsCents(scenes);

        // Update spent amounts from scene data
        Object.entries(departmentCents).forEach(([dept, cents]) => {
            const deptBudget = budgets[productionId].departments?.[dept];
            if (deptBudget) {
                const itemsCents = (deptBudget.items || [])
                    .reduce((sum, item) => sum + toCents(item.actualCost), 0);
                deptBudget.spent = deptBudget.items?.length
                    ? (itemsCents + cents) / 100
                    : cents / 100;
            }
        });

        budgets[productionId].lastUpdated = new Date().toISOString();
        const saved = saveBudgets(budgets);

        return {
            budget: budgets[productionId],
            outcome: saved ? 'synced' : 'save_failed',
            scenesWithCosts
        };
    };

    // Read only: never creates or changes saved data (the Board Dashboard uses
    // it). Spending is worked out the way the Production Budget shows it after
    // its sync on open, and status follows the Financial page: Over Budget when
    // spent is more than allocated, Warning past 90%, otherwise On Track.
    // Returns null when the production has no Total Budget or the saved budget
    // data can't be read, so no false status is ever shown.
    const getBudgetStatus = (production) => {
        if (!production || production.id === undefined || production.id === null) return null;
        const budgets = loadBudgets();
        if (loadFailed) return null;
        const budget = budgets[production.id];
        if (!isBudgetSet(budget)) return null;
        const totalBudget = parseFloat(budget.totalBudget) || 0;
        if (totalBudget <= 0) return null;

        const departments = isBudgetSet(budget.departments) ? budget.departments : {};
        let allocatedCents = 0;
        Object.values(departments).forEach(dept => {
            if (isBudgetSet(dept)) allocatedCents += toCents(dept.allocated);
        });
        const spentCents = Object.values(getSpentCents(production, departments))
            .reduce((sum, cents) => sum + cents, 0);

        const percentUsed = allocatedCents > 0 ? (spentCents / allocatedCents) * 100 : 0;
        const status = spentCents > allocatedCents ? 'over' : percentUsed > 90 ? 'warning' : 'on_track';
        return {
            totalBudget,
            totalAllocated: allocatedCents / 100,
            totalSpent: spentCents / 100,
            percentUsed,
            status
        };
    };

    return {
        loadBudgets,
        saveBudgets,
        getProductionBudget,
        updateProductionBudget,
        updateDepartmentBudget,
        addBudgetItem,
        updateBudgetItem,
        deleteBudgetItem,
        calculateBudgetSummary,
        getAllProductionsBudgetSummary,
        syncDepartmentCosts,
        getBudgetStatus,
        getDepartmentSpent,
        countItemsWithCost,
        getStorageStatus,
        getRefusedSaveMessage,
        DEFAULT_BUDGET_STRUCTURE
    };
})();

window.budgetService = BudgetService;
