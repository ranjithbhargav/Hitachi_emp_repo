# Hitachi Employee Management - Backend API

Node.js + Express backend for managing employees, accounts, projects, and assignments with AWS Aurora RDS.

## 📋 Prerequisites

- Node.js (v16 or higher)
- AWS Aurora RDS MySQL instance
- Database already created with tables

## 🚀 Setup Instructions

### Step 1: Install Dependencies

```bash
cd backend
npm install
```

### Step 2: Configure Environment Variables

1. Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```

2. Edit `.env` and add your Aurora RDS credentials:
```env
DB_HOST=your-aurora-endpoint.region.rds.amazonaws.com
DB_USER=admin
DB_PASSWORD=your-actual-password
DB_NAME=hitachi_employee_management
DB_PORT=3306
PORT=5000
NODE_ENV=development
```

### Step 3: Start the Server

Development mode (with auto-reload):
```bash
npm run dev
```

Production mode:
```bash
npm start
```

The server will start on `http://localhost:5000`

## 📡 API Endpoints

### Health Check
- `GET /api/health` - Check server status

### Employees
- `GET /api/employees` - Get all active employees
- `GET /api/employees/:id` - Get single employee
- `GET /api/employees/:id/assignments` - Get employee with assignments
- `POST /api/employees` - Create new employee
- `PUT /api/employees/:id` - Update employee
- `DELETE /api/employees/:id` - Deactivate employee

### Accounts
- `GET /api/accounts` - Get all active accounts
- `GET /api/accounts/:id` - Get single account
- `GET /api/accounts/:id/projects` - Get account with projects
- `POST /api/accounts` - Create new account
- `PUT /api/accounts/:id` - Update account
- `DELETE /api/accounts/:id` - Deactivate account

### Projects
- `GET /api/projects` - Get all active projects with team counts
- `GET /api/projects/:id` - Get single project
- `GET /api/projects/:id/team` - Get project team members
- `POST /api/projects` - Create new project
- `PUT /api/projects/:id` - Update project
- `DELETE /api/projects/:id` - Deactivate project

### Assignments
- `GET /api/assignments` - Get all assignments
- `GET /api/assignments/active` - Get active assignments only
- `GET /api/assignments/:id` - Get single assignment
- `POST /api/assignments` - Create new assignment
- `PUT /api/assignments/:id` - Update assignment
- `DELETE /api/assignments/:id` - Delete assignment

### Team Roster
- `GET /api/roster` - Get all roster entries
- `GET /api/roster/project/:projectId` - Get roster by project
- `GET /api/roster/employee/:employeeId` - Get roster by employee
- `POST /api/roster` - Create roster entry
- `PUT /api/roster/:id` - Update roster entry
- `DELETE /api/roster/:id` - Delete roster entry

## 📝 Example API Requests

### Create Employee
```bash
curl -X POST http://localhost:5000/api/employees \
  -H "Content-Type: application/json" \
  -d '{
    "employee_name": "John Doe",
    "email": "john.doe@hitachi.com",
    "date_of_hire": "2024-01-15",
    "date_of_birth": "1995-05-20",
    "team": "Engineering"
  }'
```

### Create Assignment
```bash
curl -X POST http://localhost:5000/api/assignments \
  -H "Content-Type: application/json" \
  -d '{
    "employee_id": 1,
    "account_id": 1,
    "project_id": 1,
    "start_date": "2024-01-15",
    "is_billable": true,
    "allocation_percentage": 100,
    "role": "Senior Engineer"
  }'
```

## 🔧 Troubleshooting

### Database Connection Issues

1. **Check Aurora Security Group**: Ensure port 3306 is open for your IP
2. **Verify Credentials**: Double-check DB_HOST, DB_USER, DB_PASSWORD in .env
3. **Test Connection**: 
```bash
mysql -h your-aurora-endpoint -u admin -p
```

### Common Errors

- **ER_DUP_ENTRY**: Duplicate email or code - use unique values
- **Connection timeout**: Check security group and network settings
- **Access denied**: Verify database user has proper permissions

## 📂 Project Structure

```
backend/
├── config/
│   └── db.js              # Database connection
├── routes/
│   ├── employees.js       # Employee endpoints
│   ├── accounts.js        # Account endpoints
│   ├── projects.js        # Project endpoints
│   ├── assignments.js     # Assignment endpoints
│   └── roster.js          # Roster endpoints
├── .env.example           # Environment template
├── server.js              # Main server file
└── package.json           # Dependencies
```

## 🔐 Security Notes

- Never commit `.env` file to Git
- Use environment variables for all sensitive data
- Enable SSL/TLS for Aurora connections in production
- Implement authentication middleware before deploying

## 📊 Next Steps

1. ✅ Backend API is ready
2. 🔜 Build React frontend
3. 🔜 Deploy to AWS (EC2/ECS/Lambda)
4. 🔜 Add authentication (JWT/OAuth)
