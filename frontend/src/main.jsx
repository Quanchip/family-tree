import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { FamilyTreeProvider } from './context/FamilyTreeContext';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
    <React.StrictMode>
        <FamilyTreeProvider>
            <App />
        </FamilyTreeProvider>
    </React.StrictMode>
);
