import { Button, IconButton, Stack, Typography } from '@mui/material'
import React, { useState } from 'react'
import { useForm } from 'react-hook-form'
import { IoMdEye, IoMdEyeOff } from 'react-icons/io'
import { Link, useNavigate } from 'react-router'
import useStore from '../store/Zustand.js'

import logo from '../assets/logo.png'

const SighUp = () => {
  const [seepass, setSeepass] = useState(false)
  const navigate = useNavigate()
    const {
        register,
        handleSubmit,
        watch,
        formState: { errors },
    } = useForm()

    const { signUp } = useStore()

    console.log("Ошибки валидации:", errors);

    const handleSubmitSignUp =(obj)=>{
        signUp(obj)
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
                    }}>Регистрация</Typography>
                    <Link className='cursor-pointer text-blue-700' to={'/login'}>Есть аккаунт?</Link>
                </Stack>

                <form onSubmit={handleSubmit(handleSubmitSignUp)}>
                    <p className='mt-4 mb-2'>Имя пользователя*</p>
                    <input className='rounded-2xl p-3 border-2 border-gray-400 w-full' type="text" {...register('name', { required: true, minLength: 2 })} placeholder='Введите имя пользователя' />
                    {errors.name && <p className="text-red-500 text-xs mt-1">Имя должно быть не менее 2 символов</p>}
                    <p className='mt-4 mb-2'>Email*</p>
                    <input className='rounded-2xl p-3 border-2 border-gray-400 w-full' type="email" {...register('email', { required: true, minLength: 2 })} placeholder='Введите Email' />
                    {errors.email && <p className="text-red-500 text-xs mt-1">Введите корректный Email</p>}
                    <p className='mt-5 mb-2'>Пароль*</p>
                    <div className='flex justify-between border-2 border-gray-400 p-3 py-2 rounded-2xl'>
                        <input className='w-full outline-0' type={`${seepass ? "text" : "password"}`} {...register('password', { required: true, minLength: 6 })} placeholder='Введите пароль' />
                        <IconButton onClick={() => setSeepass(!seepass)}>
                            {seepass ? <IoMdEye /> : <IoMdEyeOff />}
                        </IconButton>
                    </div>
                    {errors.password && <p className="text-red-500 text-xs mt-1">Пароль должен быть не менее 6 символов</p>}
                    <p className='text-[15px] mt-3'>Регистрируясь, вы соглашаетесь с нашими  <span className='text-blue-600'>Условиями обслуживания</span>  и  <span className='text-blue-600'>Условиями обслуживания</span></p>
                    <Button type='submit' variant='contained' sx={{
                        width:'100%',
                        p:1.5,
                        marginTop:'20px',
                        borderRadius:'12px'
                    }}>Зарегистрироваться</Button>
                </form>

            </div>
        </div>
    )
}

export default SighUp