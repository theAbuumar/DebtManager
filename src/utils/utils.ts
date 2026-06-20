import axios from 'axios';
import { create } from 'zustand';

export const axiosRequest = axios.create({
    baseURL: import.meta.env.VITE_api
})

export const saveToken = (access, refresh) => {
    localStorage.setItem('access', access)
    localStorage.setItem('refresh', refresh)
}

const getToken = () => {
    return localStorage.getItem('access')
}

axiosRequest.interceptors.request.use(
    (config) => {
        const token = getToken()

        if (token) {
            config.headers['Authorization'] = `Bearer ${token}`
        }
        return config
    }
)


// 3. ИНТЕРЦЕПТОР ОТВЕТОВ: Ловит 401 ошибку и обновляет токен
axiosRequest.interceptors.response.use(
    (response) => response, // Если всё ок, просто пропускаем ответ дальше
    async (error) => {
        const originalRequest = error.config;

        // Проверяем, что сервер вернул 401 и этот запрос еще НЕ пытался обновиться (_retry)
        if (error.response?.status === 401 && !originalRequest._retry) {
            originalRequest._retry = true; // Ставим метку, чтобы не уйти в бесконечный цикл

            try {
                const refreshToken = localStorage.getItem('refresh');

                // Делаем запрос на обновление токена (используем чистый axios, а не axiosRequest!)
                const response = await axios.post(`${import.meta.env.VITE_api}/auth/refresh`, {
                    refreshToken: refreshToken // Если бэк ждет рефреш в теле запроса
                });

                // Бэк должен прислать новый accessToken (и возможно новый refreshToken)
                const { accessToken, newRefreshToken } = response.data;

                // Сохраняем новые токены
                localStorage.setItem('access', accessToken);
                if (newRefreshToken) {
                    localStorage.setItem('refresh', newRefreshToken);
                }

                // Обновляем заголовок Authorization в упавшем запросе
                originalRequest.headers.Authorization = `Bearer ${accessToken}`;

                // Повторяем первоначальный запрос с новым токеном! Юзер даже ничего не заметит
                return axiosRequest(originalRequest);

            } catch (refreshError) {
                // Если даже рефреш-токен протух (прошло 7 дней) — всё, сессия умерла
                console.error('Рефреш токен тоже умер. Нужно авторизоваться заново.');
                localStorage.removeItem('access');
                localStorage.removeItem('refresh');

                // Здесь можно сделать редирект на страницу логина
                window.location.href = '/login';
                return Promise.reject(refreshError);
            }
        }

        // Если ошибка не 401, то просто пробрасываем её дальше (например, нашу 422)
        return Promise.reject(error);
    }
);