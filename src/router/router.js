import { lazy } from "react";

export const LogIn=lazy(()=>import('../components/LogIn'))
export const SignUp=lazy(()=>import('../components/SighUp'))
export const Folders=lazy(()=>import('../pages/folders/Folders'))
export const Debts=lazy(()=>import('../pages/debts/Debts'))