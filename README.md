## Trellofy

Trellofy is a full-stack Kanban board application built with the MERN stack (MongoDB, Express.js, React, and Node.js). It allows users to organize tasks visually using boards, lists, and cards.

### Features
- Create and manage Kanban boards  
- Organize tasks into lists and cards  
- Drag and drop cards between lists  
- Customize boards and tasks with persistent storage  

### Tech Stack
- **Frontend:** React  
- **Backend:** Node.js, Express  
- **Database:** MongoDB  

### Local Setup

#### Prerequisites
- Node.js (v18 or later recommended)
- MongoDB (local instance or MongoDB Atlas)
- npm

#### Clone the repository
```bash
git clone https://github.com/G-Gewargis/trellofy.git
cd trellofy
```
Setup the backend and env. Start the backend:
```bash
cd server
npm install
MONGO_URI=your_mongodb_connection_string
PORT=5000
npm start
```
Frontend Setup:
```bash
cd client
npm install
npm start
```

#### Notes
This project was built to practice full-stack development, REST API design, and state management in React.