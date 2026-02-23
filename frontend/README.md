# Hitachi Employee Management - Frontend

React frontend application for managing employees, accounts, projects, and assignments.

## 📋 Prerequisites

- Node.js (v16 or higher)
- Backend API running on http://localhost:5000

## 🚀 Setup Instructions

### Step 1: Install Dependencies

```bash
cd frontend
npm install
```

### Step 2: Start the Development Server

```bash
npm start
```

The app will open automatically at `http://localhost:3000`

## 🎯 Features

### Dashboard
- Overview statistics (employees, projects, accounts)
- Billable vs non-billable counts
- Recent projects list

### Employees Management
- View all employees
- Add new employee
- Edit employee details
- Deactivate employees
- Track date of hire, DOB, team

### Projects Management
- View all projects with team sizes
- Add new projects
- Edit project details
- Link projects to accounts
- Track project streams (EDER, TIS, etc.)

### Accounts Management
- View all customer accounts
- Add new accounts (Toyota, Hitachi, etc.)
- Edit account details
- Deactivate accounts

### Assignments
- Assign employees to accounts and projects
- Set allocation percentage (50%, 100%, etc.)
- Mark as billable/non-billable
- Define roles
- Track start and end dates

### Team Roster
- Track employee shifts (General, Morning, Night, etc.)
- Manage locations (Bengaluru, Tokyo, Remote)
- Set effective dates for roster changes

## 📱 Pages

- **/** - Dashboard with statistics
- **/employees** - Employee management
- **/projects** - Project management
- **/accounts** - Account management
- **/assignments** - Employee-project assignments
- **/roster** - Team roster with shifts and locations

## 🎨 Built With

- React 18
- React Router DOM
- Axios for API calls
- Modern CSS with gradients and animations

## 🔧 Configuration

The app uses a proxy to connect to the backend API. This is configured in `package.json`:

```json
"proxy": "http://localhost:5000"
```

This means all API calls like `/api/employees` automatically go to `http://localhost:5000/api/employees`.

## 📝 Usage Examples

### Adding an Employee
1. Go to Employees page
2. Click "+ Add Employee"
3. Fill in the form (name, email, hire date, etc.)
4. Click "Create"

### Creating an Assignment
1. Go to Assignments page
2. Click "+ Add Assignment"
3. Select employee, account, and project
4. Set dates and allocation percentage
5. Check "Billable" if applicable
6. Click "Create"

## 🚀 Build for Production

```bash
npm run build
```

This creates an optimized production build in the `build/` folder.

## 📂 Project Structure

```
frontend/
├── public/
│   └── index.html
├── src/
│   ├── components/
│   │   ├── Dashboard.js
│   │   ├── Employees.js
│   │   ├── Projects.js
│   │   ├── Accounts.js
│   │   ├── Assignments.js
│   │   └── Roster.js
│   ├── App.js
│   ├── App.css
│   ├── index.js
│   └── index.css
└── package.json
```

## 🎯 Next Steps

1. ✅ Frontend is ready
2. 🔜 Add authentication (login/logout)
3. 🔜 Add user roles and permissions
4. 🔜 Deploy to AWS (S3 + CloudFront)
5. 🔜 Add data export (CSV/Excel)
6. 🔜 Add reporting and analytics
