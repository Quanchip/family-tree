import React, { createContext, useContext, useReducer, useCallback } from 'react';
import * as api from '../utils/api';

const FamilyTreeContext = createContext(null);

const initialState = {
    members: [],
    loading: false,
    error: null,
    selectedMember: null,
    menuPosition: null,
    modalMode: null, // 'add-father' | 'add-mother' | 'add-child' | 'edit' | null
};

function reducer(state, action) {
    switch (action.type) {
        case 'SET_LOADING':
            return { ...state, loading: true, error: null };
        case 'SET_ERROR':
            return { ...state, loading: false, error: action.payload };
        case 'SET_MEMBERS':
            return { ...state, members: action.payload, loading: false };
        case 'ADD_MEMBER':
            return {
                ...state,
                members: [...state.members.filter((m) => m._id !== action.payload._id), action.payload],
                loading: false,
            };
        case 'UPDATE_MEMBER':
            return {
                ...state,
                members: state.members.map((m) =>
                    m._id === action.payload._id ? action.payload : m
                ),
                loading: false,
            };
        case 'DELETE_MEMBER':
            return {
                ...state,
                members: state.members.filter((m) => m._id !== action.payload),
                loading: false,
                selectedMember: null,
                menuPosition: null,
            };
        case 'SELECT_MEMBER':
            return {
                ...state,
                selectedMember: action.payload.member,
                menuPosition: action.payload.position,
            };
        case 'CLEAR_SELECTION':
            return { ...state, selectedMember: null, menuPosition: null, modalMode: null };
        case 'SET_MODAL_MODE':
            return { ...state, modalMode: action.payload, menuPosition: null };
        default:
            return state;
    }
}

export function FamilyTreeProvider({ children }) {
    const [state, dispatch] = useReducer(reducer, initialState);

    const fetchMembers = useCallback(async () => {
        dispatch({ type: 'SET_LOADING' });
        try {
            const data = await api.getMembers();
            dispatch({ type: 'SET_MEMBERS', payload: data });
        } catch (err) {
            dispatch({ type: 'SET_ERROR', payload: err.message });
        }
    }, []);

    const addMember = useCallback(async (memberData) => {
        dispatch({ type: 'SET_LOADING' });
        try {
            await api.createMember(memberData);
            // Refetch all to get updated references
            const data = await api.getMembers();
            dispatch({ type: 'SET_MEMBERS', payload: data });
            dispatch({ type: 'CLEAR_SELECTION' });
        } catch (err) {
            dispatch({ type: 'SET_ERROR', payload: err.response?.data?.error || err.message });
            throw err;
        }
    }, []);

    const editMember = useCallback(async (id, memberData) => {
        dispatch({ type: 'SET_LOADING' });
        try {
            await api.updateMember(id, memberData);
            const data = await api.getMembers();
            dispatch({ type: 'SET_MEMBERS', payload: data });
            dispatch({ type: 'CLEAR_SELECTION' });
        } catch (err) {
            dispatch({ type: 'SET_ERROR', payload: err.response?.data?.error || err.message });
            throw err;
        }
    }, []);

    const removeMember = useCallback(async (id) => {
        dispatch({ type: 'SET_LOADING' });
        try {
            await api.deleteMember(id);
            const data = await api.getMembers();
            dispatch({ type: 'SET_MEMBERS', payload: data });
            dispatch({ type: 'CLEAR_SELECTION' });
        } catch (err) {
            dispatch({ type: 'SET_ERROR', payload: err.response?.data?.error || err.message });
        }
    }, []);

    const selectMember = useCallback((member, position) => {
        dispatch({ type: 'SELECT_MEMBER', payload: { member, position } });
    }, []);

    const clearSelection = useCallback(() => {
        dispatch({ type: 'CLEAR_SELECTION' });
    }, []);

    const setModalMode = useCallback((mode) => {
        dispatch({ type: 'SET_MODAL_MODE', payload: mode });
    }, []);

    return (
        <FamilyTreeContext.Provider
            value={{
                ...state,
                fetchMembers,
                addMember,
                editMember,
                removeMember,
                selectMember,
                clearSelection,
                setModalMode,
            }}
        >
            {children}
        </FamilyTreeContext.Provider>
    );
}

export function useFamilyTree() {
    const context = useContext(FamilyTreeContext);
    if (!context) throw new Error('useFamilyTree must be used within FamilyTreeProvider');
    return context;
}
