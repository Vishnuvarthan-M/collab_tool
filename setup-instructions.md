
# Project Setup Instructions

Follow these steps to get the Co-Edit application running in a local environment.

## 1. MongoDB Configuration
- Create a cluster on [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
- Whitelist your IP in "Network Access".
- Create a Database User in "Database Access".
- Copy your connection string.

## 2. Environment Variables
Ensure your `.env` file contains the following (do not commit this file to GitHub):

```env
MONGODB_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net/coedit
PORT=3001
API_KEY=your_gemini_api_key
```

## 3. Running the Backend
1. Install Node modules: `npm install`
2. Start the server: `npx ts-node server/server.ts`
3. The server should log: `Successfully connected to MongoDB Atlas`

## 4. Running the Frontend
1. Ensure the `EditorPage.tsx` is pointing to the correct server URL (default: `http://localhost:3001`).
2. Open the application in your browser.
3. Login and start creating documents!
