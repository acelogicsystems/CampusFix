import {useState, useEffect, useContext } from 'react';
import { useParams, Link } from 'react-router-dom'; 
import { getIssueById, updateIssueStatus, deleteIssue } from '../../services/issueService';
import { AuthContext } from '../../context/AuthContext';

function IssueDetails() {
    const {id} = useParams();
    const { user } = useContext(AuthContext);
    const isAdmin = user?.role === 'Admin'
    const [issue, setIssues] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

   const handleStatusChange = async (event) => {
    const newStatus =  event.target.value;
    try {
        const response = await updateIssueStatus(id, newStatus);

        if (response.success) {
            setIssues(response.data);
        }
    } catch (error) {
        console.error('Status update failed:', error);
        setError('Unable to update issue status')
    }
   }

   const handleDeleteIssue = async () => {
    const confirmed = window.confirm('Are you sure you want to delete this issue? This action cannot be undone.');

    if (!confirmed) return;

    try {
        const response = await deleteIssue(id);

        if (response.success) {
            alert('Issue deleted successfully.');
            window.location.href = '/admin';
        }
    } catch (error) {
        console.error('Issue delete failed:', error);
        alert('Unable to delete this issue.');
    }
   };

    useEffect(() => {
        const fetchIssue = async () => {
            try {
                const response = await getIssueById(id);
                

                if (response.success) {
                    console.log('ISSUE BEING STORED')
                    setIssues(response.data);
                } else {
                    setError('Unable to find this issue.')
                }
            } catch (error) {
                console.error('Error fetching issue:', error);
                setError('Failed to retrieve issue details.')
            } finally {
                setLoading(false);
            }
        };
        fetchIssue();
    }, [id])

    if (loading) {
        return <p>Loading issue details...</p>;
    }

    if (error) {
        return <p>{error}</p>;
    }

    if (!issue) {
        return <p>Issue not found.</p>
    }

    return (
        <div className='issue-details-page'>
            <Link to="/my-issues" className="back-link">
            ← Back to My Issues
            </Link>
            <div className='issue-details-header'>
                <div>
                    <p className='page-eyebrow'>MAINTENANCE REPORT</p>
                    <h1>{issue.title}</h1>
                    <p>Review the details of your submitted report.</p>
                </div>

                <span className={`status-badge ${issue.status.toLowerCase().replace(' ', '-')}`}>
                    {issue.status}
                </span>
            </div>

            <div className='issue-details-card'>
                <div className='details-section'>
                <h3>Description</h3>
                <p>{issue.description}</p>
            </div>
            
            <div className='details-grid'>
                <div>
                    <span>Category</span>
                    <strong>{issue.category}</strong>
                </div>
                <div>
                <span>Location</span>
                <strong>{issue.location}</strong> 
                </div>
            
            <div>
            <span>Priority</span>
            <strong>{issue.priority}</strong>
            </div>
            <div>
                <span>Date Reported</span>
                <strong>{new Date(issue.createdAt).toLocaleDateString()}</strong>
            </div>
            {isAdmin && (
                <div className='admin-status-control'>
                    <label htmlFor='issues-status'>Update Status</label>

                    <select id='issue-status'
                        value={issue.status}
                        onChange={handleStatusChange}>
                            <option value="Pending">Pending</option>
                            <option value="In Progress">In Progress</option>
                            <option value='Resolved'>Resolved</option>
                        </select>
                </div>
            )}

            {isAdmin && (
                <div className='admin-delete-control'>
                    <button type='button'
                    onClick={handleDeleteIssue}>
                        Delete Issue
                    </button>
                </div>
            )}
            <div className='reporter-section'>
                <h3>Reporter Information</h3>

                <div className='reporter-info'>
                    <div>
                        <span>Full Name</span>

                    <strong>{issue.reportedBy?.name || 'unknown'}</strong>
                    </div>

                    <div>
                        <span>Email Address</span>
                        <strong>{issue.reportedBy?.email || 'Unavailable'}</strong>
                    </div>
                </div>
            </div>
        </div>
    </div>
</div>

    
    );
}

export default IssueDetails;