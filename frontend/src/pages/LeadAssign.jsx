import { useState, useEffect } from 'react';
import { getLeads, getEmployees } from '../services/api';

const LeadAssign = () => {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedLeads, setSelectedLeads] = useState([]);
  const [assignCount, setAssignCount] = useState('');
  const [juniors, setJuniors] = useState([]);
  const [selectedJunior, setSelectedJunior] = useState('');
  
  const currentUser = JSON.parse(localStorage.getItem('user') || '{}');

  useEffect(() => {
    fetchLeads();
    fetchEmployees();
  }, []);

  const fetchEmployees = async () => {
    try {
      const response = await getEmployees();
      // Filter out admin and add assignedLeads count
      const employees = response.data
        .filter(emp => emp.email !== 'admin@crm.com')
        .map(emp => ({
          ...emp,
          assignedLeads: 0
        }));
      setJuniors(employees);
    } catch (error) {
      console.error('Error fetching employees:', error);
    }
  };

  const fetchLeads = async () => {
    try {
      const response = await getLeads();
      const leadsWithAssignment = response.data.map(lead => ({
        ...lead,
        assignedTo: lead.assignedTo || null
      }));
      setLeads(leadsWithAssignment);
    } catch (error) {
      console.error('Error fetching leads:', error);
    } finally {
      setLoading(false);
    }
  };

  const assignedLeads = leads.filter(lead => lead.assignedTo);
  const unassignedLeads = leads.filter(lead => !lead.assignedTo);

  const handleLeadSelection = (leadId) => {
    setSelectedLeads(prev => 
      prev.includes(leadId) 
        ? prev.filter(id => id !== leadId)
        : [...prev, leadId]
    );
  };

  const handleManualAssign = () => {
    if (!selectedJunior) {
      alert('Please select a junior to assign leads');
      return;
    }

    // If using count input
    if (assignCount && parseInt(assignCount) > 0) {
      const count = parseInt(assignCount);
      if (count > unassignedLeads.length) {
        alert(`Only ${unassignedLeads.length} unassigned leads available`);
        return;
      }

      const leadsToAssign = unassignedLeads.slice(0, count);
      const updatedLeads = leads.map(lead => {
        if (leadsToAssign.find(l => l.id === lead.id)) {
          return { ...lead, assignedTo: selectedJunior };
        }
        return lead;
      });

      setLeads(updatedLeads);
      setAssignCount('');
      setSelectedJunior('');
      alert(`Successfully assigned ${count} lead(s) to ${juniors.find(j => j.id === parseInt(selectedJunior))?.name}`);
      return;
    }

    // If using checkbox selection
    if (selectedLeads.length === 0) {
      alert('Please select at least one lead or enter a count');
      return;
    }

    const updatedLeads = leads.map(lead => {
      if (selectedLeads.includes(lead.id)) {
        return { ...lead, assignedTo: selectedJunior };
      }
      return lead;
    });

    setLeads(updatedLeads);
    setSelectedLeads([]);
    setSelectedJunior('');
    alert(`Successfully assigned ${selectedLeads.length} lead(s) to ${juniors.find(j => j.id === parseInt(selectedJunior))?.name}`);
  };

  const handleSelectByCount = () => {
    if (!assignCount || parseInt(assignCount) <= 0) {
      alert('Please enter a valid number');
      return;
    }

    const count = Math.min(parseInt(assignCount), unassignedLeads.length);
    const leadsToSelect = unassignedLeads.slice(0, count).map(lead => lead.id);
    setSelectedLeads(leadsToSelect);
  };

  const handleAutoDistribute = () => {
    const unassigned = leads.filter(lead => !lead.assignedTo);
    
    if (unassigned.length === 0) {
      alert('No unassigned leads to distribute');
      return;
    }

    const leadsPerJunior = Math.floor(unassigned.length / juniors.length);
    const remainder = unassigned.length % juniors.length;

    let updatedLeads = [...leads];
    let unassignedIndex = 0;

    juniors.forEach((junior, index) => {
      const leadsToAssign = leadsPerJunior + (index < remainder ? 1 : 0);
      
      for (let i = 0; i < leadsToAssign; i++) {
        const leadToUpdate = unassigned[unassignedIndex];
        const leadIndex = updatedLeads.findIndex(l => l.id === leadToUpdate.id);
        updatedLeads[leadIndex] = { ...updatedLeads[leadIndex], assignedTo: junior.id.toString() };
        unassignedIndex++;
      }
    });

    setLeads(updatedLeads);
    alert(`Successfully distributed ${unassigned.length} leads equally among ${juniors.length} juniors`);
  };

  if (loading) {
    return <div className="flex justify-center items-center h-96 text-gray-600">Loading...</div>;
  }

  return (
    <div className="max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-1">Lead Assignment</h2>
        <p className="text-gray-600">Assign leads to your team members</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">All Leads</p>
              <p className="text-3xl font-bold text-gray-900">{leads.length}</p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Assigned Leads</p>
              <p className="text-3xl font-bold text-gray-900">{assignedLeads.length}</p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Unassigned Leads</p>
              <p className="text-3xl font-bold text-gray-900">{unassignedLeads.length}</p>
            </div>
            <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Current User Info */}
      <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Current User</h3>
        <div className="flex items-center">
          <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold text-lg mr-4">
            {currentUser.name?.charAt(0).toUpperCase() || 'A'}
          </div>
          <div>
            <p className="font-semibold text-gray-900">{currentUser.name || 'Admin User'}</p>
            <p className="text-sm text-gray-600">{currentUser.email || 'admin@example.com'}</p>
            <p className="text-xs text-gray-500 mt-1">Team Manager</p>
          </div>
        </div>
      </div>

      {/* Assignment Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Manual Assignment */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Manual Assignment</h3>
          
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">Select Junior</label>
            <select
              value={selectedJunior}
              onChange={(e) => setSelectedJunior(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Choose a team member...</option>
              {juniors.map(junior => (
                <option key={junior.id} value={junior.id}>{junior.name}</option>
              ))}
            </select>
          </div>

          {/* Quick Assign by Count */}
          <div className="mb-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
            <label className="block text-sm font-medium text-gray-700 mb-2">Quick Assign by Count</label>
            <p className="text-xs text-gray-600 mb-2">Enter number of leads to assign automatically from unassigned list</p>
            <div className="flex gap-2">
              <input
                type="number"
                min="1"
                max={unassignedLeads.length}
                value={assignCount}
                onChange={(e) => setAssignCount(e.target.value)}
                placeholder={`Max: ${unassignedLeads.length}`}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                onClick={handleSelectByCount}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition text-sm font-medium whitespace-nowrap"
              >
                Select Leads
              </button>
            </div>
            {assignCount && parseInt(assignCount) > 0 && (
              <p className="text-xs text-green-600 mt-2">
                ✓ Will assign first {Math.min(parseInt(assignCount), unassignedLeads.length)} unassigned leads
              </p>
            )}
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Or Select Leads Manually ({selectedLeads.length} selected)
            </label>
            <div className="max-h-60 overflow-y-auto border border-gray-300 rounded-lg p-2">
              {unassignedLeads.length === 0 ? (
                <p className="text-gray-500 text-sm text-center py-4">No unassigned leads available</p>
              ) : (
                <>
                  <div className="flex justify-between items-center p-2 bg-gray-50 rounded mb-2 sticky top-0">
                    <button
                      onClick={() => setSelectedLeads(unassignedLeads.map(l => l.id))}
                      className="text-xs text-blue-600 hover:text-blue-700 font-medium"
                    >
                      Select All
                    </button>
                    <button
                      onClick={() => setSelectedLeads([])}
                      className="text-xs text-red-600 hover:text-red-700 font-medium"
                    >
                      Clear All
                    </button>
                  </div>
                  {unassignedLeads.map(lead => (
                    <label key={lead.id} className="flex items-center p-2 hover:bg-gray-50 rounded cursor-pointer">
                      <input
                        type="checkbox"
                        checked={selectedLeads.includes(lead.id)}
                        onChange={() => handleLeadSelection(lead.id)}
                        className="mr-3 w-4 h-4 text-blue-600"
                      />
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-900">{lead.name}</p>
                        <p className="text-xs text-gray-500">{lead.email}</p>
                      </div>
                    </label>
                  ))}
                </>
              )}
            </div>
          </div>

          <button
            onClick={handleManualAssign}
            disabled={!selectedJunior || (selectedLeads.length === 0 && !assignCount)}
            className="w-full py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white rounded-lg transition font-medium"
          >
            {assignCount && parseInt(assignCount) > 0 
              ? `Assign ${Math.min(parseInt(assignCount), unassignedLeads.length)} Leads`
              : `Assign ${selectedLeads.length} Selected Leads`
            }
          </button>
        </div>

        {/* Auto Distribution */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Auto Distribution</h3>
          
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
            <div className="flex items-start">
              <svg className="w-5 h-5 text-blue-600 mr-2 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <div>
                <p className="text-sm font-medium text-blue-900 mb-1">How it works:</p>
                <p className="text-xs text-blue-700">
                  Unassigned leads will be distributed equally among all team members. 
                  If leads cannot be divided evenly, some members will receive one extra lead.
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-2 mb-4">
            <p className="text-sm text-gray-600">
              <strong>{unassignedLeads.length}</strong> unassigned leads will be distributed among <strong>{juniors.length}</strong> team members
            </p>
            <p className="text-sm text-gray-600">
              Each member will receive approximately <strong>{Math.floor(unassignedLeads.length / juniors.length)}</strong> leads
            </p>
          </div>

          <button
            onClick={handleAutoDistribute}
            disabled={unassignedLeads.length === 0}
            className="w-full py-2 bg-green-600 hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white rounded-lg transition font-medium"
          >
            Distribute Equally
          </button>
        </div>
      </div>

      {/* Team Members List */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Team Members</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {juniors.map(junior => {
            const assignedCount = leads.filter(l => l.assignedTo === junior.id.toString()).length;
            return (
              <div key={junior.id} className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-center mb-3">
                  <div className="w-10 h-10 bg-purple-600 rounded-full flex items-center justify-center text-white font-bold mr-3">
                    {junior.name.charAt(0)}
                  </div>
                  <div>
                    <p className="font-medium text-gray-900 text-sm">{junior.name}</p>
                    <p className="text-xs text-gray-500">{junior.email}</p>
                  </div>
                </div>
                <div className="bg-gray-50 rounded p-2">
                  <p className="text-xs text-gray-600">Assigned Leads</p>
                  <p className="text-2xl font-bold text-gray-900">{assignedCount}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default LeadAssign;
