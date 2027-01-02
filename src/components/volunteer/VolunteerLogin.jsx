/**
 * VolunteerLogin.jsx
 * Public volunteer portal login/lookup component
 * Email-based or ID-based lookup with session management
 * No passwords required - simple volunteer identification
 */

const { useState, useEffect } = React;

// Session management utilities
const SESSION_KEYS = {
  ID: 'volunteerSessionId',
  DATA: 'volunteerSessionData',
  EXPIRY: 'volunteerSessionExpiry'
};

const SESSION_DURATION = 8 * 60 * 60 * 1000; // 8 hours in milliseconds

const saveVolunteerSession = (volunteer) => {
  try {
    const expiry = Date.now() + SESSION_DURATION;
    sessionStorage.setItem(SESSION_KEYS.ID, volunteer.id);
    sessionStorage.setItem(SESSION_KEYS.DATA, JSON.stringify(volunteer));
    sessionStorage.setItem(SESSION_KEYS.EXPIRY, expiry.toString());
    
    // Also save in format expected by VolunteerSelfDashboard
    const sessionData = {
      volunteerId: volunteer.id,
      loginTime: Date.now(),
      volunteer: volunteer
    };
    sessionStorage.setItem('volunteerSession', JSON.stringify(sessionData));
    
    return true;
  } catch (error) {
    console.error('Error saving session:', error);
    return false;
  }
};

const checkVolunteerSession = () => {
  try {
    const expiry = sessionStorage.getItem(SESSION_KEYS.EXPIRY);
    if (!expiry || Date.now() > parseInt(expiry, 10)) {
      clearVolunteerSession();
      return null;
    }
    
    const data = sessionStorage.getItem(SESSION_KEYS.DATA);
    if (!data) return null;
    
    return JSON.parse(data);
  } catch (error) {
    console.error('Error checking session:', error);
    clearVolunteerSession();
    return null;
  }
};

const clearVolunteerSession = () => {
  sessionStorage.removeItem(SESSION_KEYS.ID);
  sessionStorage.removeItem(SESSION_KEYS.DATA);
  sessionStorage.removeItem(SESSION_KEYS.EXPIRY);
};

// Main Component
window.VolunteerLogin = ({ isModal = false, onClose, onSuccess }) => {
  const storage = window.volunteerStorageService;
  
  // Tab management
  const [activeTab, setActiveTab] = useState('email'); // 'email' or 'id'
  
  // Form state
  const [emailInput, setEmailInput] = useState('');
  const [volunteerIdInput, setVolunteerIdInput] = useState('');
  
  // UI state
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showHelp, setShowHelp] = useState(false);
  
  // Don't auto-redirect on mount - let user explicitly login
  // This was causing the modal to flash and close immediately
  
  // Email validation
  const isValidEmail = (email) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };
  
  // Handle email lookup
  const handleEmailLookup = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    
    // Validate email
    if (!emailInput.trim()) {
      setError('Please enter your email address');
      return;
    }
    
    if (!isValidEmail(emailInput)) {
      setError('Please enter a valid email address');
      return;
    }
    
    setLoading(true);
    
    // Simulate async lookup
    setTimeout(() => {
      try {
        if (!storage?.getVolunteerProfiles) {
          setError('Volunteer system not available. Please try again later.');
          setLoading(false);
          return;
        }
        
        const volunteers = storage.getVolunteerProfiles();
        const volunteer = volunteers.find(
          v => v.email?.toLowerCase() === emailInput.toLowerCase().trim()
        );
        
        if (volunteer) {
          // Success - save session and navigate
          if (saveVolunteerSession(volunteer)) {
            setSuccess(`Welcome back, ${volunteer.firstName}!`);
            setTimeout(() => {
              if (onSuccess) {
                onSuccess(volunteer);
              }
            }, 500);
          } else {
            setError('Unable to create session. Please try again.');
          }
        } else {
          setError(
            "We couldn't find a volunteer profile with that email. Make sure you're using the email from your application."
          );
        }
      } catch (err) {
        console.error('Lookup error:', err);
        setError('Couldn’t look up that volunteer. Try again.');
      } finally {
        setLoading(false);
      }
    }, 300);
  };

  // Handle ID lookup
  const handleIdLookup = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    
    if (!volunteerIdInput.trim()) {
      setError('Please enter your Volunteer ID');
      return;
    }
    
    setLoading(true);
    
    setTimeout(() => {
      try {
        if (!storage?.getVolunteerProfiles) {
          setError('Volunteer system not available. Please try again later.');
          setLoading(false);
          return;
        }
        
        const volunteers = storage.getVolunteerProfiles();
        // Look for volunteer with matching ID (stored in volunteerInfo.volunteerId or custom field)
        const volunteer = volunteers.find(
          v => v.id === volunteerIdInput.trim() || 
               v.volunteerInfo?.volunteerId === volunteerIdInput.trim()
        );
        
        if (volunteer) {
          if (saveVolunteerSession(volunteer)) {
            setSuccess(`Welcome back, ${volunteer.firstName}!`);
            setTimeout(() => {
              if (onSuccess) {
                onSuccess(volunteer);
              }
            }, 500);
          } else {
            setError('Unable to create session. Please try again.');
          }
        } else {
          setError('No volunteer profile found with that ID. Please check your ID or try email lookup.');
        }
      } catch (err) {
        console.error('Lookup error:', err);
        setError('Couldn’t look up that volunteer. Try again.');
      } finally {
        setLoading(false);
      }
    }, 300);
  };
  
  // Reset form when switching tabs
  const switchTab = (tab) => {
    setActiveTab(tab);
    setError('');
    setSuccess('');
    setEmailInput('');
    setVolunteerIdInput('');
  };
  
  // Open application form
  const openApplicationForm = () => {
    if (isModal && onClose) {
      onClose();
    }
    // Trigger application form open (parent component handles this)
    if (window.openVolunteerApplication) {
      window.openVolunteerApplication();
    }
  };
  
  const containerClass = isModal
    ? 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50'
    : 'min-h-screen bg-gradient-to-br from-violet-50 to-indigo-50 py-12 px-4';
  
  const contentClass = isModal
    ? 'bg-white rounded-lg shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto'
    : 'max-w-2xl mx-auto';
  
  return (
    <div className={containerClass}>
      <div className={contentClass}>
        {/* Header */}
        <div className="bg-gradient-to-r from-violet-600 to-indigo-600 text-white px-8 py-8 relative">
          {isModal && onClose && (
            <button
              onClick={onClose}
              className="absolute top-4 right-4 text-white hover:text-gray-200 text-2xl w-8 h-8 flex items-center justify-center"
              aria-label="Close"
            >
              ×
            </button>
          )}
          <h1 className="text-3xl font-bold mb-2">Volunteer Portal Login</h1>
          <p className="text-violet-100 text-lg">Access your volunteer dashboard</p>
        </div>
        
        <div className="bg-white px-8 py-6">
          {/* Tab Navigation */}
          <div className="flex border-b border-gray-200 mb-6">
            <button
              onClick={() => switchTab('email')}
              className={`flex-1 px-6 py-3 text-center font-semibold transition-colors relative ${
                activeTab === 'email'
                  ? 'text-violet-600 border-b-2 border-violet-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Email Lookup
            </button>
            <button
              onClick={() => switchTab('id')}
              className={`flex-1 px-6 py-3 text-center font-semibold transition-colors relative ${
                activeTab === 'id'
                  ? 'text-violet-600 border-b-2 border-violet-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Volunteer ID Lookup
            </button>
          </div>
          
          {/* Success Message */}
          {success && (
            <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
              <div className="flex items-center text-green-800">
                <span className="text-xl mr-2">✓</span>
                <span className="font-medium">{success}</span>
              </div>
            </div>
          )}
          
          {/* Error Message */}
          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
              <div className="flex items-start text-red-800">
                <span className="text-xl mr-2 flex-shrink-0">⚠</span>
                <div className="flex-1">
                  <p className="font-medium mb-2">{error}</p>
                  {error.includes("couldn't find") && (
                    <button
                      onClick={openApplicationForm}
                      className="text-red-700 underline hover:text-red-900 text-sm font-semibold"
                    >
                      Haven't applied yet? Apply to Volunteer →
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
          
          {/* Tab Content: Email Lookup */}
          {activeTab === 'email' && (
            <form onSubmit={handleEmailLookup} className="space-y-6">
              <div>
                <label htmlFor="email-input" className="block text-sm font-semibold text-gray-900 mb-2">
                  Enter your email address
                </label>
                <input
                  title="Login"
                  placeholder="Enter your login"
                  id="email-input"
                  type="email"
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder="volunteer@email.com"
                  className="w-full px-4 py-3 text-lg border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500 focus:border-transparent"
                  disabled={loading}
                  autoFocus
                />
                <p className="mt-2 text-sm text-gray-600">
                  Use the email address from your volunteer application
                </p>
              </div>
              
              <button
                type="submit"
                disabled={loading}
                className="w-full px-6 py-4 bg-violet-600 hover:bg-violet-700 disabled:bg-gray-400 text-white rounded-lg font-semibold text-lg transition-colors"
              >
                {loading ? 'Finding Your Profile...' : 'Find My Profile'}
              </button>
            </form>
          )}
          
          {/* Tab Content: ID Lookup */}
          {activeTab === 'id' && (
            <div>
              <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <p className="text-sm text-blue-900 mb-1">
                  <strong>Your Volunteer ID was provided when you were approved.</strong>
                </p>
                <p className="text-sm text-blue-800">
                  Check your welcome email for your ID.
                </p>
              </div>
              
              <form onSubmit={handleIdLookup} className="space-y-6">
                <div>
                  <label htmlFor="id-input" className="block text-sm font-semibold text-gray-900 mb-2">
                    Enter your Volunteer ID
                  </label>
                  <input
                    id="id-input"
                    type="text"
                    value={volunteerIdInput}
                    onChange={(e) => setVolunteerIdInput(e.target.value.toUpperCase())}
                    placeholder="VOL12345"
                    className="w-full px-4 py-3 text-lg border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500 focus:border-transparent font-mono"
                    disabled={loading}
                    autoFocus
                  />
                  <p className="mt-2 text-sm text-gray-600">
                    Format: VOL followed by numbers
                  </p>
                </div>
                
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full px-6 py-4 bg-violet-600 hover:bg-violet-700 disabled:bg-gray-400 text-white rounded-lg font-semibold text-lg transition-colors"
                >
                  {loading ? 'Finding Your Profile...' : 'Find My Profile'}
                </button>
                
                <div className="text-center">
                  <button
                    type="button"
                    onClick={() => switchTab('email')}
                    className="text-violet-600 hover:text-violet-800 text-sm font-semibold"
                  >
                    Don't have your ID? Use email lookup instead →
                  </button>
                </div>
              </form>
            </div>
          )}
          
          {/* Security Note */}
          <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="flex items-start">
              <span className="text-2xl mr-3 flex-shrink-0">ℹ️</span>
              <div className="text-sm text-blue-900">
                <p className="font-semibold mb-1">For your security</p>
                <p>
                  We only show your upcoming shifts and profile. For sensitive changes, please contact the volunteer coordinator.
                </p>
              </div>
            </div>
          </div>

          {/* Need Help Section */}
          <div className="mt-6">
            <button
              onClick={() => setShowHelp(!showHelp)}
              className="text-violet-600 hover:text-violet-800 font-semibold flex items-center"
            >
              Need help accessing your account?
              <span className="ml-2">{showHelp ? '▼' : '▶'}</span>
            </button>
            
            {showHelp && (
              <div className="mt-4 p-4 bg-gray-50 rounded-lg space-y-3 text-sm text-gray-700">
                <p>
                  <strong>Forgot your email?</strong> Contact our volunteer coordinator for assistance.
                </p>
                <p>
                  <strong>Never received a Volunteer ID?</strong> Use email lookup instead - it's easier!
                </p>
                <p>
                  <strong>Applied recently?</strong> It may take 3-5 business days to be approved. Check back soon!
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
      
    </div>
  );
};

// Export session utilities for use in other components
window.volunteerSession = {
  save: saveVolunteerSession,
  check: checkVolunteerSession,
  clear: clearVolunteerSession
};
