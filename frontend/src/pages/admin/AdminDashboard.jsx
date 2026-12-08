import { useState, useEffect } from 'react';
import {
    LayoutDashboard,
   // ClipboardList,
    Clock,
    CheckCircle,
    AlertTriangle,
    ShieldCheck,
    Trash2
} from 'lucide-react';
import { Link } from 'react-router-dom';

import API from '../../services/api';
import { updateIssueStatus } from '../../services/issueService';

function AdminDashboard() {
    const [stats, setStats] = useState({
        totalIssues: 0,
        pendingIssues: 0,
        inProgressIssues: 0,
        resolvedIssues: 0
    })
    const [issues, setIssues] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('All');
    const [priorityFilter, setPriorityFilter] = useState('All');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    


    // filter maintenance issues
    const filteredIssues = issues.filter((issue) => {
        const search = searchTerm.trim().toLowerCase();
        const matchesSearch = !search || [issue.title, issue.location, issue.category].some((value) => String(value ?? '').toLowerCase().includes(search));
        const matchesStatus = statusFilter === 'All' || issue.status === statusFilter;
        const matchesPriority = priorityFilter === 'All' || issue.priority === priorityFilter;

        return matchesSearch && matchesStatus && matchesPriority;
    });

    useEffect(() => {
        console.log('ADMIN EFFECT STARTED');

    const fetchStats = async () => {
        try {
            const response = await API.get('/issues/stats/overview');
            console.log('FULL AXIOS RESPONSE:', response);
            console.log('RESPONSE DATA:', response.data);
            console.log('RESPONSE DATA DATA:', response.data.data);
            console.log('RESPONSE KEYS:', Object.keys(response.data));

            if (response.data.success === true) {
                console.log('ADMIN SUCCESS CONFIRMED');

                setStats(response.data.data);
                setError('');
            } else {
                console.log('ADMIN SUCCESS FAILED');
                setError('Unable to retrieve dashboard statistics.');
            }
        } catch (error) {
            console.log('REQUEST ERROR:', error);
            setError('Failed to load admin statistics.');
        } finally {
            setLoading(false);
        }
    };
    fetchStats();
    }, []);

const handleStatusChange = async (issueId, newStatus) => {
    try {
        const response = await updateIssueStatus(issueId, newStatus);

        if(response.success) {
            // update the issue in the table

            setIssues((previousIssues) => previousIssues.map((issue) => (issue.id || issue._id) === issueId ? 
           response.data : issue));

           // Refresh dashboard statistics

           try {
            const statsResponse = await API.get(
                '/issues/stats/overview'
            );

            if (statsResponse.data.success) {
                setStats(statsResponse.data.data)
            }
           } catch (statsError) {
             console.error('Failed to refresh statistics:', statsError);
           }
        }
    } catch (error) {
        console.error('Status update error:', error);
    }
};

const handleDeleteIssue = async(issueId) => {
    const confirmed = window.confirm('Are you sure you want to delete this maintenance report?');

    if (!confirmed) return;

    try {
        const response = await API.delete(`/issues/${issueId}`);

        if (response.data.success) {
            setIssues((previousIssues) => previousIssues.filter((issue) => (issue.id || issue._id) !== issueId));

            const statsResponse = await API.get('/issues/stats/overview');

            if(statsResponse.data.success) {
                setStats(statsResponse.data.data);
            }
        }
    } catch (error) {
        console.error('Delete issue error:', error);
    }
};
    useEffect(() => {
        const fetchIssues = async () => {
            try {
                const response = await API.get('/issues');

                if (response.data.success) {
                    setIssues(response.data.data || []);
                }
            } catch (error) {
                console.error('Admin issues error:', error);
            }
        }
        fetchIssues();
    }, [])

    return (
        <div className='admin-dashboard'>
           <div className='admin-header'>
            <div>
                <p className='page-eyebrow'>CAMPUSFIX MANAGEMENT</p>
                <h1>Admin Dashboard</h1>
                <p>Monitor, manage and resolve campus maintenance reports.</p>
            </div>
            <div className='admin-header-badge'>
                <ShieldCheck size={18} />
                <span>Administrator</span>
            </div>
           </div>

           {loading ? (
            <p>Loading dashboard statistics...</p>
           ) : error ? (
            <p className='auth-error'>{error}</p>
           ) : (
            <div className='admin-stats-grid'>
                <div className='admin-stat-card'>
                    <LayoutDashboard size={22} />
                    <p>Total Issues</p>
                    <h2>{stats.totalIssues}</h2>
                </div>

                <div className='admin-stat-card'>
                    <Clock size={22} />
                    <p>Pending Issues</p>
                    <h2>{stats.pendingIssues}</h2>
                </div>
                <div className='admin-stat-card'>
                    <AlertTriangle size={22}/>
                    <p>In Progress</p>
                    <h2>{stats.inProgressIssues}</h2>
                </div>
                <div className='admin-stat-card'>
                    <CheckCircle size={22} />
                    <p>Resolved Issues</p>
                    <h2>{stats.resolvedIssues}</h2>
                </div>
            </div>
           )}

           <div className='admin-issues-section'>
            <div className='admin-section-header'>
                <div>
                    <h2>All Maintenance</h2>
                    <p>Review reports submitted by students.</p>
                </div>

                <span>{filteredIssues.length} Reports</span>
            </div>
            <div className='admin-filters'>
                <div className='admin-search'>
                    <input type='text'
                    placeholder='Search by title, location or category...'
                    value={searchTerm}
                    onChange={(event) => setSearchTerm(event.target.value)}/>
                </div>
                <div className='admin-filter'>
                    <select value={statusFilter}
                           onChange={(event) => setStatusFilter(event.target.value)}>
                            <option value='All'>All Statuses</option>
                            <option value='Pending'>Pending</option>
                            <option value='In Progress'>In Progress</option>
                            <option value='Resolved'>Resolved</option>
                           </select>
                </div>
                <div className='admin-filter'>
                    <select value={priorityFilter}
                    onChange={(event) => setPriorityFilter(event.target.value)}>
                        <option value='All'>All Priorities</option>
                        <option value='Low'>Low</option>
                        <option value='Medium'>Medium</option>
                        <option value='High'>High</option>
                    </select>
                </div>
                <button 
                className='admin-clear-filters'
                onClick={() => {
                    setSearchTerm('');
                    setStatusFilter('All');
                    setPriorityFilter('All')
                }}>
                    Clear filters
                </button>
            </div>
            <div className='admin-table-wrapper'>
                <table className='admin-issues-table'>
                    <thead>
                        <tr>
                            <th>Issue</th>
                            <th>Category</th>
                            <th>Location</th>
                            <th>Priority</th>
                            <th>Status</th>
                            <th>Date</th>
                            <th>Action</th>
                        </tr>
                    </thead>

                    <tbody>
                        {filteredIssues.length === 0 ? (
                            <tr>
                                <td colSpan="7">No maintenance issues found.</td>
                            </tr>
                        ): (
                            filteredIssues.map((issue) => (
                                <tr key={issue.id || issue._id}>
                                    <td>
                                        <Link to={`/my-issues/${issue.id || issue._id}`}
                                        className='admin-issue-link'>
                                            {issue.title}
                                        </Link>
                                    </td>
                                    <td>{issue.category}</td>
                                    <td>{issue.location}</td>
                                    <td>
                                        <span className={`admin-priority priority-$
                                        {issue.priority.toLowerCase()}`}>
                                            {issue.priority}
                                        </span>
                                    </td>
                                    <td>
                                        <select
                                        className={`admin-status-select status-${issue.status
                                                       .toLowerCase()
                                                       .replace(' ', '-')
                                        }`}
                                         value={issue.status}
                                                onChange={(event) => handleStatusChange( issue.id || issue._id, event.target.value)}>
                                                    <option value='Pending'>Pending</option>
                                                    <option value='In Progress'>In Progress</option>
                                                    <option value='Resolved'>Resolved</option>
                                                </select>
                                    </td>
                                    <td>
                                        {new Date(issue.createdAt).toLocaleDateString()}
                                    </td>
                                    <td>
                                        <button className='admin-delete-button'
                                           onClick={() => handleDeleteIssue(issue.id || issue._id)}
                                           title='Delete issue'>
                                            <Trash2 size={17}/>
                                           </button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
           </div>
        </div>
    );
}

export default AdminDashboard;