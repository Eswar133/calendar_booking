// API Configuration
const API_URL = 'http://localhost:3000';

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    setupTabNavigation();
    setupEventListeners();
    checkServerStatus();
});

// ============================================
// TAB NAVIGATION
// ============================================

function setupTabNavigation() {
    const tabButtons = document.querySelectorAll('.tab-button');
    const tabContents = document.querySelectorAll('.tab-content');

    tabButtons.forEach(button => {
        button.addEventListener('click', () => {
            const tabName = button.getAttribute('data-tab');

            // Remove active class from all buttons and contents
            tabButtons.forEach(btn => btn.classList.remove('active'));
            tabContents.forEach(content => content.classList.remove('active'));

            // Add active class to clicked button and corresponding content
            button.classList.add('active');
            document.getElementById(tabName).classList.add('active');
        });
    });
}

// ============================================
// EVENT LISTENERS
// ============================================

function setupEventListeners() {
    // Users
    document.getElementById('createUserForm').addEventListener('submit', handleCreateUser);
    document.getElementById('getUserForm').addEventListener('submit', handleGetUser);

    // Meetings
    document.getElementById('createMeetingForm').addEventListener('submit', handleCreateMeeting);
    document.getElementById('updateMeetingForm').addEventListener('submit', handleUpdateMeeting);
    document.getElementById('deleteMeetingForm').addEventListener('submit', handleDeleteMeeting);
    document.getElementById('filterMeetingsForm').addEventListener('submit', handleGetMeetings);
}

// ============================================
// USER OPERATIONS
// ============================================

async function handleCreateUser(e) {
    e.preventDefault();

    const name = document.getElementById('userName').value;
    const email = document.getElementById('userEmail').value;
    const phone = document.getElementById('userPhone').value;

    const messageEl = document.getElementById('userMessage');

    try {
        const response = await fetch(`${API_URL}/users`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, email, phone: phone || null })
        });

        const data = await response.json();

        if (data.success) {
            showMessage(messageEl, `✅ User created! ID: ${data.data.id}`, 'success');
            document.getElementById('createUserForm').reset();
        } else {
            showMessage(messageEl, `❌ ${data.message}`, 'error');
        }
    } catch (error) {
        showMessage(messageEl, `❌ Error: ${error.message}`, 'error');
    }
}

async function handleGetUser(e) {
    e.preventDefault();

    const userId = document.getElementById('getUserId').value;
    const messageEl = document.getElementById('getUserMessage');
    const detailsEl = document.getElementById('userDetails');

    try {
        const response = await fetch(`${API_URL}/users/${userId}`);
        const data = await response.json();

        if (data.success) {
            showMessage(messageEl, '✅ User found', 'success');
            displayUserDetails(data.data, detailsEl);
        } else {
            showMessage(messageEl, `❌ ${data.message}`, 'error');
            detailsEl.innerHTML = '';
            detailsEl.classList.remove('show');
        }
    } catch (error) {
        showMessage(messageEl, `❌ Error: ${error.message}`, 'error');
    }
}

function displayUserDetails(user, element) {
    const html = `
        <h3>User Details</h3>
        <p><strong>ID:</strong> ${user.id}</p>
        <p><strong>Name:</strong> ${user.name}</p>
        <p><strong>Email:</strong> ${user.email}</p>
        <p><strong>Phone:</strong> ${user.phone || 'N/A'}</p>
        <p><strong>Created:</strong> ${new Date(user.createdAt).toLocaleString()}</p>
        <p><strong>Meetings:</strong> ${user.Meetings ? user.Meetings.length : 0}</p>
    `;
    element.innerHTML = html;
    element.classList.add('show');
}

// ============================================
// MEETING OPERATIONS
// ============================================

async function handleCreateMeeting(e) {
    e.preventDefault();

    const userId = document.getElementById('meetingUserId').value;
    const title = document.getElementById('meetingTitle').value;
    const description = document.getElementById('meetingDescription').value;
    const startTime = new Date(document.getElementById('meetingStartTime').value).toISOString();
    const endTime = new Date(document.getElementById('meetingEndTime').value).toISOString();

    const messageEl = document.getElementById('meetingMessage');

    // Validation
    if (new Date(startTime) >= new Date(endTime)) {
        showMessage(messageEl, '❌ Start time must be before end time', 'error');
        return;
    }

    try {
        const response = await fetch(`${API_URL}/meetings`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                userId: parseInt(userId),
                title,
                description: description || null,
                startTime,
                endTime
            })
        });

        const data = await response.json();

        if (data.success) {
            showMessage(messageEl, `✅ Meeting created! ID: ${data.data.id}`, 'success');
            document.getElementById('createMeetingForm').reset();
        } else {
            showMessage(messageEl, `❌ ${data.message}`, 'error');
        }
    } catch (error) {
        showMessage(messageEl, `❌ Error: ${error.message}`, 'error');
    }
}

async function handleUpdateMeeting(e) {
    e.preventDefault();

    const meetingId = document.getElementById('updateMeetingId').value;
    const title = document.getElementById('updateMeetingTitle').value;
    const description = document.getElementById('updateMeetingDescription').value;

    const messageEl = document.getElementById('updateMeetingMessage');

    // At least one field must be updated
    if (!title && !description) {
        showMessage(messageEl, '❌ Enter at least one field to update', 'error');
        return;
    }

    const updateData = {};
    if (title) updateData.title = title;
    if (description) updateData.description = description;

    try {
        const response = await fetch(`${API_URL}/meetings/${meetingId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(updateData)
        });

        const data = await response.json();

        if (data.success) {
            showMessage(messageEl, '✅ Meeting updated successfully', 'success');
            document.getElementById('updateMeetingForm').reset();
        } else {
            showMessage(messageEl, `❌ ${data.message}`, 'error');
        }
    } catch (error) {
        showMessage(messageEl, `❌ Error: ${error.message}`, 'error');
    }
}

async function handleDeleteMeeting(e) {
    e.preventDefault();

    const meetingId = document.getElementById('deleteMeetingId').value;
    const messageEl = document.getElementById('deleteMeetingMessage');

    if (!confirm('Are you sure you want to delete this meeting?')) {
        return;
    }

    try {
        const response = await fetch(`${API_URL}/meetings/${meetingId}`, {
            method: 'DELETE'
        });

        const data = await response.json();

        if (data.success) {
            showMessage(messageEl, '✅ Meeting deleted successfully', 'success');
            document.getElementById('deleteMeetingForm').reset();
        } else {
            showMessage(messageEl, `❌ ${data.message}`, 'error');
        }
    } catch (error) {
        showMessage(messageEl, `❌ Error: ${error.message}`, 'error');
    }
}

async function handleGetMeetings(e) {
    e.preventDefault();

    const filterId = document.getElementById('filterUserId').value;
    const messageEl = document.getElementById('meetingsTableMessage');
    const tableEl = document.getElementById('meetingsTable');

    try {
        let url = `${API_URL}/meetings`;
        if (filterId) {
            url += `?userId=${filterId}`;
        }

        const response = await fetch(url);
        const data = await response.json();

        if (data.success) {
            if (data.data.length > 0) {
                displayMeetingsTable(data.data, tableEl);
                messageEl.innerHTML = '';
                messageEl.classList.remove('show');
            } else {
                tableEl.innerHTML = '<div class="empty-state"><p>No meetings found</p></div>';
                messageEl.innerHTML = '';
                messageEl.classList.remove('show');
            }
        } else {
            showMessage(messageEl, `❌ ${data.message}`, 'error');
            tableEl.innerHTML = '';
        }
    } catch (error) {
        showMessage(messageEl, `❌ Error: ${error.message}`, 'error');
    }
}

function displayMeetingsTable(meetings, element) {
    let html = `
        <table>
            <thead>
                <tr>
                    <th>ID</th>
                    <th>User</th>
                    <th>Title</th>
                    <th>Start Time</th>
                    <th>End Time</th>
                    <th>Description</th>
                </tr>
            </thead>
            <tbody>
    `;

    meetings.forEach(meeting => {
        const startTime = new Date(meeting.startTime).toLocaleString();
        const endTime = new Date(meeting.endTime).toLocaleString();
        const user = meeting.User ? meeting.User.name : 'Unknown';
        const description = meeting.description || '-';

        html += `
            <tr>
                <td>${meeting.id}</td>
                <td>${user}</td>
                <td>${meeting.title}</td>
                <td>${startTime}</td>
                <td>${endTime}</td>
                <td>${description}</td>
            </tr>
        `;
    });

    html += `
            </tbody>
        </table>
    `;

    element.innerHTML = html;
}

// ============================================
// SERVER STATUS
// ============================================

async function checkServerStatus() {
    const statusEl = document.getElementById('apiStatus');

    try {
        const response = await fetch(`${API_URL}/health`);
        const data = await response.json();

        if (data.success) {
            statusEl.textContent = '🟢 Online';
            statusEl.classList.add('online');
            statusEl.classList.remove('offline', 'checking');
        } else {
            setOfflineStatus();
        }
    } catch (error) {
        setOfflineStatus();
    }

    // Check every 10 seconds
    setInterval(async () => {
        try {
            const response = await fetch(`${API_URL}/health`);
            const data = await response.json();

            if (data.success) {
                statusEl.textContent = '🟢 Online';
                statusEl.classList.add('online');
                statusEl.classList.remove('offline', 'checking');
            } else {
                setOfflineStatus();
            }
        } catch {
            setOfflineStatus();
        }
    }, 10000);
}

function setOfflineStatus() {
    const statusEl = document.getElementById('apiStatus');
    statusEl.textContent = '🔴 Offline';
    statusEl.classList.add('offline');
    statusEl.classList.remove('online', 'checking');
}

// ============================================
// UTILITIES
// ============================================

function showMessage(element, message, type) {
    element.textContent = message;
    element.className = `message show ${type}`;

    // Auto-hide after 5 seconds
    setTimeout(() => {
        element.classList.remove('show');
    }, 5000);
}
