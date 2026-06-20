import React, { useState } from 'react'
import logo from '../assets/logo.png'
import { Button, IconButton, Stack, Typography } from '@mui/material'
import { Link, useNavigate } from 'react-router'
import { useForm } from 'react-hook-form'

import { IoMdEye } from "react-icons/io";
import { IoMdEyeOff } from "react-icons/io";
import useStore  from '../store/Zustand.js'  
import { saveToken } from '../utils/utils'

const LogIn = () => {
    const [seepass, setSeepass] = useState(false)
    const navigate=useNavigate()
    const {
        register,
        handleSubmit,
        watch,
        formState: { errors },
    } = useForm()

    const {logIn}= useStore()

    const handleSubmitLogIn=(obj)=>{
        logIn(obj)
        console.log(obj);
        navigate('/')
    }

    return (
        <div className='bg-gray-200 h-screen pt-31.5'>
            <div className='w-130 m-auto rounded-2xl p-10 bg-white'>
                <img src={logo} alt="" className='w-20 rounded-full h-20 m-auto' />
                <Stack direction={'row'} sx={{
                    justifyContent: 'space-between',
                    alignItems: 'center',
                }}>
                    <Typography variant='h5' sx={{
                        fontWeight:'600'
                    }}>Войти</Typography>
                    <Link className='cursor-pointer text-blue-700' to={'/signup'}>Нет аккаунта?</Link>
                </Stack>

                <form onSubmit={handleSubmit(handleSubmitLogIn)}>
                    <p className='mt-4 mb-2'>Имя пользователя</p>
                    <input className='rounded-2xl p-3 border-2 border-gray-400 w-full' type="text" {...register('email', { required: true, minLength: 2 })} placeholder='Введите имя пользователя' />
                    <p className='mt-5 mb-2'>Пароль</p>
                    <div className='flex justify-between border-2 border-gray-400 p-3 py-2 rounded-2xl'>
                        <input className='w-full outline-0' type={`${seepass ? "text" : "password"}`} {...register('password', { required: true, minLength: 6 })} placeholder='Введите пароль' />
                        <IconButton onClick={() => setSeepass(!seepass)}>
                            {seepass ? <IoMdEye /> : <IoMdEyeOff />}
                        </IconButton>
                    </div>
                    <p className='cursor-pointer text-end mt-2'>Зыбыли пароль?</p>
                    <Button type='submit' variant='contained' sx={{
                        width:'100%',
                        p:1.5,
                        marginTop:'20px',
                        borderRadius:'12px'
                    }}>Войти</Button>
                </form>

            </div>
        </div>
    )
}

export default LogIn