/**
 * Props on a scene are saved in one of two shapes: a plain list (written by
 * Scene Builder and the props CSV import) or { items: [...] } (written by the
 * Props screen and the sample data). Both shapes stay as they are in storage.
 * Every screen reads props through here so it sees the same list either way.
 */
(function (global) {
  // The scene's props as a list, whatever shape they are saved in.
  function getItems(scene) {
    const props = scene && scene.props;
    if (Array.isArray(props)) return props;
    if (props && Array.isArray(props.items)) return props.items;
    return [];
  }

  // A new props value holding these items, in the shape already saved.
  function withItems(props, items) {
    if (Array.isArray(props)) return items;
    return { ...(props && typeof props === 'object' ? props : {}), items };
  }

  // A copy of the production for the Props screen: every scene's props as
  // { items }, and every prop with an id, so it can be edited and deleted.
  // The saved production is not changed.
  function forPropsScreen(production) {
    if (!production || !Array.isArray(production.acts)) return production;
    return {
      ...production,
      acts: production.acts.map((act, actIndex) => ({
        ...act,
        scenes: (Array.isArray(act && act.scenes) ? act.scenes : []).map((scene, sceneIndex) => {
          const props = scene && scene.props;
          const list = getItems(scene).map(prop => (prop && typeof prop === 'object' ? prop : { name: String(prop || '') }));
          const usedIds = new Set(list.filter(item => item.id != null).map(item => String(item.id)));
          const items = list.map((item, propIndex) => {
            if (item.id != null) return item;
            let id = `prop-${actIndex}-${sceneIndex}-${propIndex}`;
            while (usedIds.has(id)) id += 'b';
            usedIds.add(id);
            return { ...item, id };
          });
          const base = props && typeof props === 'object' && !Array.isArray(props) ? props : {};
          return { ...scene, props: { ...base, items } };
        })
      }))
    };
  }

  global.sceneProps = { getItems, withItems, forPropsScreen };
})(typeof window !== 'undefined' ? window : globalThis);
