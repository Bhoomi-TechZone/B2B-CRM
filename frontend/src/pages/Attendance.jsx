import { useState, useEffect } from 'react';
import { getEmployees } from '../services/api';

const Attendance = () => {
  const [attendanceRecords, setAttendanceRecords] = useState([]);
  const [todayAttendance, setTodayAttendance] = useState(null);
  const [loading, setLoading] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [viewMode, setViewMode] = useState('my-attendance'); // 'my-attendance' or 'all-attendance'
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]); // Today's date in YYYY-MM-DD format
  const [allEmployees, setAllEmployees] = useState([]);
  
  // Get current user info
  const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
  const isAdmin = currentUser.email === 'admin@crm.com'; // Check if admin

  useEffect(() => {
    // Fetch employees from backend
    fetchEmployees();
    
    // Load attendance records from localStorage
    const stored = localStorage.getItem('attendanceRecords');
    if (stored) {
      setAttendanceRecords(JSON.parse(stored));
    }

    // Check if already marked today
    checkTodayAttendance();

    // Update current time every second
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const fetchEmployees = async () => {
    try {
      const response = await getEmployees();
      setAllEmployees(response.data);
    } catch (err) {
      console.error('Error fetching employees:', err);
    }
  };

  const checkTodayAttendance = () => {
    const stored = localStorage.getItem('attendanceRecords');
    if (stored) {
      const records = JSON.parse(stored);
      const today = new Date().toLocaleDateString();
      const todayRecord = records.find(r => new Date(r.date).toLocaleDateString() === today);
      setTodayAttendance(todayRecord);
    }
  };

  const getCurrentPosition = () => {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error('Geolocation is not supported by your browser'));
        return;
      }

      let attempts = 0;
      const maxAttempts = 3;
      let bestPosition = null;

      const tryGetPosition = () => {
        attempts++;
        
        navigator.geolocation.getCurrentPosition(
          (position) => {
            console.log(`Location attempt ${attempts}:`, {
              lat: position.coords.latitude,
              lng: position.coords.longitude,
              accuracy: position.coords.accuracy,
              timestamp: new Date(position.timestamp).toLocaleString()
            });

            // If accuracy is poor (>100m) and we haven't tried enough, try again
            if (position.coords.accuracy > 100 && attempts < maxAttempts) {
              if (!bestPosition || position.coords.accuracy < bestPosition.accuracy) {
                bestPosition = position.coords;
              }
              console.log(`Accuracy is ${position.coords.accuracy}m, trying again for better accuracy...`);
              setTimeout(tryGetPosition, 1000); // Try again after 1 second
              return;
            }

            // Use the best position we got
            const coords = bestPosition && bestPosition.accuracy < position.coords.accuracy 
              ? bestPosition 
              : position.coords;

            resolve({
              latitude: coords.latitude,
              longitude: coords.longitude,
              accuracy: coords.accuracy,
              altitude: coords.altitude,
              heading: coords.heading,
              speed: coords.speed,
              accuracyLevel: coords.accuracy < 50 ? 'excellent' : coords.accuracy < 100 ? 'good' : coords.accuracy < 500 ? 'fair' : 'poor'
            });
          },
          (error) => {
            let errorMessage = 'Unable to retrieve location';
            switch(error.code) {
              case error.PERMISSION_DENIED:
                errorMessage = 'Location permission denied. Please allow location access in your browser settings and try again.';
                break;
              case error.POSITION_UNAVAILABLE:
                errorMessage = 'Location information unavailable. Make sure GPS is enabled on your device. Desktop users: Try using your mobile phone for more accurate location.';
                break;
              case error.TIMEOUT:
                if (attempts < maxAttempts) {
                  console.log(`Timeout on attempt ${attempts}, retrying...`);
                  setTimeout(tryGetPosition, 500);
                  return;
                }
                errorMessage = 'Location request timed out. Please try again in a location with better GPS signal or use a mobile device.';
                break;
            }
            console.error('Geolocation error:', error);
            reject(new Error(errorMessage));
          },
          {
            enableHighAccuracy: true,    // Use GPS for best accuracy
            timeout: 20000,               // Wait up to 20 seconds
            maximumAge: 0                 // Don't use cached position
          }
        );
      };

      tryGetPosition();
    });
  };

  const markAttendance = async (type) => {
    setLoading(true);
    setLocationError('');

    try {
      const location = await getCurrentPosition();
      const userName = localStorage.getItem('userName') || 'User';
      
      const newRecord = {
        id: Date.now(),
        userName: userName,
        date: new Date().toISOString(),
        type: type, // 'check-in' or 'check-out'
        location: {
          latitude: location.latitude,
          longitude: location.longitude,
          accuracy: location.accuracy
        },
        timestamp: new Date().toLocaleString()
      };

      // Update today's attendance if check-in exists
      const stored = localStorage.getItem('attendanceRecords');
      let records = stored ? JSON.parse(stored) : [];
      
      if (type === 'check-out') {
        // Update existing check-in record with check-out info
        const today = new Date().toLocaleDateString();
        const todayRecordIndex = records.findIndex(r => 
          new Date(r.date).toLocaleDateString() === today && r.type === 'check-in'
        );
        
        if (todayRecordIndex !== -1) {
          records[todayRecordIndex].checkOut = {
            time: new Date().toLocaleString(),
            location: location
          };
        } else {
          records.unshift(newRecord);
        }
      } else {
        records.unshift(newRecord);
      }

      localStorage.setItem('attendanceRecords', JSON.stringify(records));
      setAttendanceRecords(records);
      checkTodayAttendance();
      
      alert(`${type === 'check-in' ? 'Check-In' : 'Check-Out'} marked successfully!`);
    } catch (error) {
      alert(`Error: ${error.message}`);
      console.error('Error marking attendance:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateWorkingHours = (checkInTime, checkOutTime) => {
    if (!checkOutTime) return 'In Progress';
    
    const checkIn = new Date(checkInTime);
    const checkOut = new Date(checkOutTime);
    const diffMs = checkOut - checkIn;
    
    const hours = Math.floor(diffMs / (1000 * 60 * 60));
    const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
    
    return `${hours}h ${minutes}m`;
  };

  const getAttendanceForDate = (employeeName, date) => {
    const dateStr = new Date(date).toLocaleDateString();
    return attendanceRecords.find(record => 
      record.userName === employeeName && 
      new Date(record.date).toLocaleDateString() === dateStr
    );
  };

  const getFilteredRecords = () => {
    if (!selectedDate) return attendanceRecords;
    
    const dateStr = new Date(selectedDate).toLocaleDateString();
    return attendanceRecords.filter(record => 
      new Date(record.date).toLocaleDateString() === dateStr
    );
  };

  const getAllEmployeesWithAttendance = () => {
    return allEmployees.map(employee => {
      const attendance = getAttendanceForDate(employee.name, selectedDate);
      return {
        ...employee,
        attendance: attendance || null,
        hasAttendance: !!attendance
      };
    });
  };

  const groupRecordsByEmployee = () => {
    const grouped = {};
    
    attendanceRecords.forEach(record => {
      const userName = record.userName || 'Unknown User';
      if (!grouped[userName]) {
        grouped[userName] = [];
      }
      grouped[userName].push(record);
    });
    
    return grouped;
  };

  const openInMaps = (lat, lng) => {
    // Option 1: Google Maps (free to view, most accurate)
    window.open(`https://www.google.com/maps?q=${lat},${lng}&z=17`, '_blank');
    
    // Option 2: OpenStreetMap (uncomment if you prefer OSM)
    // window.open(`https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}&zoom=17#map=17/${lat}/${lng}`, '_blank');
  };

  const formatTime = (date) => {
    return new Date(date).toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      second: '2-digit'
    });
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', { 
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const canCheckIn = !todayAttendance || todayAttendance.type === 'check-out';
  const canCheckOut = todayAttendance && todayAttendance.type === 'check-in' && !todayAttendance.checkOut;

  return (
    <div className="max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-1">Attendance</h2>
          <p className="text-gray-600">Mark your attendance with location tracking</p>
        </div>
        
        {/* Admin View Toggle */}
        {isAdmin && (
          <div className="flex bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => setViewMode('my-attendance')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition ${
                viewMode === 'my-attendance'
                  ? 'bg-white text-blue-600 shadow'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              My Attendance
            </button>
            <button
              onClick={() => setViewMode('all-attendance')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition ${
                viewMode === 'all-attendance'
                  ? 'bg-white text-blue-600 shadow'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              All Employees
            </button>
          </div>
        )}
      </div>

      {/* Current Time Display */}
      <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg p-6 mb-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-blue-100 text-sm mb-1">Current Date & Time</p>
            <p className="text-3xl font-bold">{formatTime(currentTime)}</p>
            <p className="text-blue-100 text-sm mt-1">{formatDate(currentTime)}</p>
          </div>
          <div className="w-16 h-16 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
        </div>
      </div>

      {/* Show My Attendance View */}
      {viewMode === 'my-attendance' && (
        <>
          {/* Attendance Actions */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        {/* Check In */}
        <div className="bg-white rounded-lg border-2 border-gray-200 p-6">
          <div className="flex items-center mb-4">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mr-4">
              <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
              </svg>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Check In</h3>
              <p className="text-sm text-gray-600">Mark your arrival</p>
            </div>
          </div>
          <button
            onClick={() => markAttendance('check-in')}
            disabled={loading || !canCheckIn}
            className={`w-full py-3 rounded-lg font-medium transition ${
              canCheckIn
                ? 'bg-green-600 hover:bg-green-700 text-white'
                : 'bg-gray-200 text-gray-500 cursor-not-allowed'
            }`}
          >
            {loading ? 'Getting Location...' : canCheckIn ? 'Check In Now' : 'Already Checked In'}
          </button>
          {todayAttendance && todayAttendance.type === 'check-in' && (
            <p className="text-sm text-green-600 mt-2 text-center">
              ✓ Checked in at {formatTime(todayAttendance.date)}
            </p>
          )}
        </div>

        {/* Check Out */}
        <div className="bg-white rounded-lg border-2 border-gray-200 p-6">
          <div className="flex items-center mb-4">
            <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center mr-4">
              <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Check Out</h3>
              <p className="text-sm text-gray-600">Mark your departure</p>
            </div>
          </div>
          <button
            onClick={() => markAttendance('check-out')}
            disabled={loading || !canCheckOut}
            className={`w-full py-3 rounded-lg font-medium transition ${
              canCheckOut
                ? 'bg-red-600 hover:bg-red-700 text-white'
                : 'bg-gray-200 text-gray-500 cursor-not-allowed'
            }`}
          >
            {loading ? 'Getting Location...' : canCheckOut ? 'Check Out Now' : 'Not Available'}
          </button>
          {todayAttendance && todayAttendance.checkOut && (
            <p className="text-sm text-red-600 mt-2 text-center">
              ✓ Checked out at {formatTime(todayAttendance.checkOut.time)}
            </p>
          )}
        </div>
      </div>

      {/* Attendance History */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Attendance History</h3>
          <p className="text-sm text-gray-600 mt-1">Your recent attendance records</p>
        </div>
        
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Check In</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Check Out</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Location</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {attendanceRecords.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-6 py-8 text-center text-gray-500">
                    <svg className="w-12 h-12 mx-auto text-gray-400 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                    </svg>
                    <p>No attendance records yet</p>
                    <p className="text-sm mt-1">Mark your first attendance above</p>
                  </td>
                </tr>
              ) : (
                attendanceRecords.map((record) => (
                  <tr key={record.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {new Date(record.date).toLocaleDateString()}
                      </div>
                      <div className="text-xs text-gray-500">
                        {new Date(record.date).toLocaleDateString('en-US', { weekday: 'short' })}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <svg className="w-4 h-4 text-green-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
                        </svg>
                        <span className="text-sm text-gray-900">{formatTime(record.date)}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {record.checkOut ? (
                        <div className="flex items-center">
                          <svg className="w-4 h-4 text-red-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                          </svg>
                          <span className="text-sm text-gray-900">{formatTime(record.checkOut.time)}</span>
                        </div>
                      ) : (
                        <span className="text-sm text-gray-400">-</span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="space-y-1">
                        <button
                          onClick={() => openInMaps(record.location.latitude, record.location.longitude)}
                          className="text-blue-600 hover:text-blue-700 text-sm flex items-center font-medium"
                        >
                          <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                          </svg>
                          View on Map
                        </button>
                        <div className="text-xs text-gray-500">
                          <div>Lat: {record.location.latitude.toFixed(6)}</div>
                          <div>Lng: {record.location.longitude.toFixed(6)}</div>
                          <div>Accuracy: ±{record.location.accuracy.toFixed(0)}m</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {record.checkOut ? (
                        <span className="px-3 py-1 bg-green-100 text-green-800 text-xs font-medium rounded-full">
                          Complete
                        </span>
                      ) : (
                        <span className="px-3 py-1 bg-yellow-100 text-yellow-800 text-xs font-medium rounded-full">
                          Active
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
        </>
      )}

      {/* Show All Employees View (Admin Only) */}
      {viewMode === 'all-attendance' && isAdmin && (
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">All Employees Attendance</h3>
                <p className="text-sm text-gray-600 mt-1">View attendance records for all employees with working hours</p>
              </div>
              
              {/* Date Filter */}
              <div className="flex items-center gap-2">
                <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                />
                <button
                  onClick={() => setSelectedDate(new Date().toISOString().split('T')[0])}
                  className="px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition"
                >
                  Today
                </button>
              </div>
            </div>
          </div>
          
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Employee</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Check In</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Check Out</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Working Hours</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Location</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {getAllEmployeesWithAttendance().map((employee) => {
                  const record = employee.attendance;
                  const workingHours = record ? calculateWorkingHours(record.date, record.checkOut?.time) : '-';
                  
                  return (
                    <tr key={employee.id} className={`hover:bg-gray-50 ${!employee.hasAttendance ? 'bg-red-50' : ''}`}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className={`w-10 h-10 ${employee.hasAttendance ? 'bg-blue-600' : 'bg-gray-400'} rounded-full flex items-center justify-center text-white font-bold mr-3`}>
                            {employee.name.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <div className="text-sm font-medium text-gray-900">{employee.name}</div>
                            <div className="text-xs text-gray-500">{employee.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">
                          {new Date(selectedDate).toLocaleDateString()}
                        </div>
                        <div className="text-xs text-gray-500">
                          {new Date(selectedDate).toLocaleDateString('en-US', { weekday: 'short' })}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {record ? (
                          <div className="flex items-center">
                            <svg className="w-4 h-4 text-green-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
                            </svg>
                            <span className="text-sm text-gray-900">{formatTime(record.date)}</span>
                          </div>
                        ) : (
                          <span className="text-sm text-red-500 font-medium">Not Marked</span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {record && record.checkOut ? (
                          <div className="flex items-center">
                            <svg className="w-4 h-4 text-red-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                            </svg>
                            <span className="text-sm text-gray-900">{formatTime(record.checkOut.time)}</span>
                          </div>
                        ) : record ? (
                          <span className="text-sm text-orange-500 font-medium">Not Checked Out</span>
                        ) : (
                          <span className="text-sm text-gray-400">-</span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {record ? (
                          <span className={`text-sm font-semibold ${record.checkOut ? 'text-blue-600' : 'text-orange-600'}`}>
                            {workingHours}
                          </span>
                        ) : (
                          <span className="text-sm text-gray-400">-</span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {record ? (
                          <button
                            onClick={() => openInMaps(record.location.latitude, record.location.longitude)}
                            className="text-blue-600 hover:text-blue-700 text-sm flex items-center font-medium"
                          >
                            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                            </svg>
                            View Map
                          </button>
                        ) : (
                          <span className="text-sm text-gray-400">-</span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {record && record.checkOut ? (
                          <span className="px-3 py-1 bg-green-100 text-green-800 text-xs font-medium rounded-full">
                            Complete
                          </span>
                        ) : record ? (
                          <span className="px-3 py-1 bg-yellow-100 text-yellow-800 text-xs font-medium rounded-full">
                            Active
                          </span>
                        ) : (
                          <span className="px-3 py-1 bg-red-100 text-red-800 text-xs font-medium rounded-full">
                            Absent
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default Attendance;
