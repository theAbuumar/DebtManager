import axios from "axios";
import { create } from "zustand";
import { axiosRequest, saveToken } from '../utils/utils.ts'
import { useNavigate } from "react-router";




const useStore = create((set, get) => ({
    sideBarOpen: true,
    lang: localStorage.getItem('lang') || 'ru',
    dark: localStorage.getItem('dark') === 'true',
    setLang: (edLang) => {
        localStorage.setItem('lang', edLang);
        set({ lang: edLang })
    },
    setDark: () => set((state) => {
        const mood = !state.dark;
        localStorage.setItem('dark', String(mood))
        if (mood) {
            document.documentElement.classList.add('dark')
        } else {
            document.documentElement.classList.remove('dark')
        }
        return { dark: mood }
    }),
    handleClickCloseSideBar: () => set((state) => ({ sideBarOpen: !state.sideBarOpen })),

    data: JSON.parse(localStorage.getItem('user')) || {},
    info: {},
    folders:{},
    contacts: [],
    debts: [],

    logIn: async (obj) => {
        try {
            let { data } = await axiosRequest.post(`/auth/login`, obj)
            saveToken(data.accessToken, data.refreshToken)
            console.log(data);
            set({ data: data })
            localStorage.setItem('user', JSON.stringify(data))
        } catch (error) {
            console.log(error);
        }
    },

    signUp: async (obj) => {
        try {
            let { data } = await axiosRequest.post('/auth/register', obj)
            saveToken(data.accessToken, data.refreshToken)
            set({ data: data })
            localStorage.setItem('user', JSON.stringify(data))
            console.log(data)
        } catch (error) {
            console.log(error);
        }
    },

    infoDashboard: async () => {
        try {
            let { data } = await axiosRequest.get('/dashboard/summary')
            console.log(data);
            const summary = data?.data?.outstanding || data?.data || data?.outstanding || data
            set({ info: summary })
        } catch (error) {
            console.log(error);
        }
    },

    getFolder: async()=>{
        try {
            let {data}=await axiosRequest.get('/folders')
            set({folders: data})
            console.log(data);
            
        } catch (error) {
            console.log(error);
        }
    },

    addFolder: async(obj)=>{
        try {
            let {data}=await axiosRequest.post('/folders', obj)
            return data
        } catch (error) {
            console.log(error);
        }
    },

    deleteFolder: async(id)=>{
        try {
            await axiosRequest.delete(`/folders/${id}`)
            get().getFolder()
        } catch (error) {
            console.log(error);
        }
    },

    getContacts: async()=>{
        try {
            let {data}=await axiosRequest.get('/contacts')
            set({contacts: data})
        } catch (error) {
            console.log(error);
        }
    },

    addContact: async(obj)=>{
        try {
            let {data}=await axiosRequest.post('/contacts', obj)
            get().getContacts()
            return data
        } catch (error) {
            console.log(error);
            throw error;
        }
    },

    addDebt: async(obj)=>{
        try {
            let {data}=await axiosRequest.post('/debts', obj)
            get().infoDashboard()
            return data
        } catch (error) {
            console.log(error);
            throw error;
        }
    },

    getDebts: async()=>{
        try {
            let {data}=await axiosRequest.get('/debts')
            const debtsData = Array.isArray(data) ? data : (Array.isArray(data?.data) ? data.data : [])
            const debtsWithPayments = await Promise.all(
                debtsData.map(async (debt)=>{
                    try {
                        let payRes = await axiosRequest.get(`/debts/${debt.id}/payments`)
                        const paymentsData = Array.isArray(payRes.data) ? payRes.data : (Array.isArray(payRes.data?.data) ? payRes.data.data : [])
                        return { ...debt, payments: paymentsData }
                    } catch {
                        return { ...debt, payments: [] }
                    }
                })
            )
            set({ debts: debtsWithPayments })
        } catch (error) {
            console.log(error);
        }
    }

}))

export default useStore;