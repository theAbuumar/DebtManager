import useStore from '../store/Zustand.js'

export const translations: any = {
  ru: {
    // Auth
    login: 'Войти',
    signUp: 'Зарегистрироваться',
    register: 'Регистрация',
    email: 'Имя пользователя',
    password: 'Пароль',
    name: 'Имя',
    noAccount: 'Нет аккаунта?',
    alreadyHaveAccount: 'Уже есть аккаунт?',
    forgotPassword: 'Забыли пароль?',
    
    // Navigation
    navDashboard: 'Панель управления',
    navDebts: 'Долги',
    navArchive: 'Архив',
    navContacts: 'Контакты',
    navFolders: 'Папки',
    navUsers: 'Пользователи',
    
    // Main Dashboard
    welcome: 'Добро пожаловать',
    netTotal: 'Чистый итог',
    theyOweMe: 'Мне должны',
    iOweThem: 'Я должен',
    allDebts: 'Все долги',
    
    // Debts & Folders
    searchByName: 'Поиск по имени',
    allContacts: 'Все контакты',
    allFolders: 'Все папки',
    sortByDate: 'Сортировка: Дата',
    sortByAmount: 'Сортировка: Сумма',
    sortByName: 'Сортировка: Имя',
    export: 'Экспорт',
    quickPay: 'Быстрый платёж',
    
    // Table
    fullName: 'Полное имя',
    amount: 'Сумма',
    progress: 'Прогресс',
    dueDate: 'Дата погашения',
    paid: 'выплачено',
    noDebts: 'Долги не найдены',
    
    // Dropdown Actions
    registerPayment: 'Внести платёж',
    deleteDebt: 'Удалить долг',
    
    // Modals
    addDebt: 'Добавить долг',
    personName: 'Имя человека',
    enterOrSelect: 'Введите или выберите имя...',
    type: 'Тип',
    folder: 'Папка',
    none: 'Нет',
    dueDateOptional: 'Дата погашения',
    description: 'Описание',
    enterDescription: 'Введите описание',
    save: 'Сохранить',
    cancel: 'Отмена',
    
    addFolder: 'Добавить папку',
    folderName: 'Название папки',
    folderColor: 'Цвет папки',
    
    quickPayTitle: 'Быстрый платёж',
    selectDebt: 'Выберите долг *',
    paymentAmount: 'Сумма платежа *',
    paymentNote: 'Примечание',
    
    // Alerts & Confirmations
    confirmDeleteFolder: 'Вы уверены, что хотите удалить эту папку?',
    confirmDeleteDebt: 'Вы уверены, что хотите удалить этот долг?',
    errorAddDebt: 'Ошибка при добавлении долга',
    errorAddFolder: 'Ошибка при добавлении папки'
  },
  en: {
    // Auth
    login: 'Login',
    signUp: 'Sign Up',
    register: 'Register',
    email: 'Username',
    password: 'Password',
    name: 'Name',
    noAccount: 'Don\'t have an account?',
    alreadyHaveAccount: 'Already have an account?',
    forgotPassword: 'Forgot password?',
    
    // Navigation
    navDashboard: 'Dashboard',
    navDebts: 'Debts',
    navArchive: 'Archive',
    navContacts: 'Contacts',
    navFolders: 'Folders',
    navUsers: 'Users',
    
    // Main Dashboard
    welcome: 'Welcome',
    netTotal: 'Net Total',
    theyOweMe: 'Owed to me',
    iOweThem: 'I owe',
    allDebts: 'All Debts',
    
    // Debts & Folders
    searchByName: 'Search by name',
    allContacts: 'All contacts',
    allFolders: 'All folders',
    sortByDate: 'Sort: Date',
    sortByAmount: 'Sort: Amount',
    sortByName: 'Sort: Name',
    export: 'Export',
    quickPay: 'Quick Payment',
    
    // Table
    fullName: 'Full Name',
    amount: 'Amount',
    progress: 'Progress',
    dueDate: 'Due Date',
    paid: 'paid',
    noDebts: 'No debts found',
    
    // Dropdown Actions
    registerPayment: 'Register Payment',
    deleteDebt: 'Delete Debt',
    
    // Modals
    addDebt: 'Add Debt',
    personName: 'Person Name',
    enterOrSelect: 'Enter or select a name...',
    type: 'Type',
    folder: 'Folder',
    none: 'None',
    dueDateOptional: 'Due Date',
    description: 'Description',
    enterDescription: 'Enter description',
    save: 'Save',
    cancel: 'Cancel',
    
    addFolder: 'Add Folder',
    folderName: 'Folder Name',
    folderColor: 'Folder Color',
    
    quickPayTitle: 'Quick Payment',
    selectDebt: 'Select debt *',
    paymentAmount: 'Payment amount *',
    paymentNote: 'Note',
    
    // Alerts & Confirmations
    confirmDeleteFolder: 'Are you sure you want to delete this folder?',
    confirmDeleteDebt: 'Are you sure you want to delete this debt?',
    errorAddDebt: 'Error adding debt',
    errorAddFolder: 'Error adding folder'
  }
}

export const useTranslation = () => {
  const { lang } = useStore()
  const t = (key: string) => {
    return translations[lang]?.[key] || translations['ru']?.[key] || key
  }
  return { t, lang }
}
