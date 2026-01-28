import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuthStore } from '../../store'
import './LoginSignup.css'

import user_icon from '../Assets/person.png'
import email_icon from '../Assets/email.png'
import password_icon from '../Assets/password.png'

function LoginSignup() {
  const navigate = useNavigate()
  const { login, users, addUser } = useAuthStore()
  
  const [action, setAction] = useState('Sign Up')
  const [formValues, setFormValues] = useState({
    name: '',
    email: '',
    password: '',
  })
  const [message, setMessage] = useState('')
  const [messageType, setMessageType] = useState('')

  const updateField = (field) => (event) => {
    setFormValues((prev) => ({
      ...prev,
      [field]: event.target.value,
    }))
  }

  const resetMessages = () => {
    setMessage('')
    setMessageType('')
  }

  const switchAction = (nextAction) => {
    setAction(nextAction)
    resetMessages()
  }

  const validateEmail = (value) => /\S+@\S+\.\S+/.test(value)

  const handleSignup = () => {
    const name = formValues.name.trim()
    const email = formValues.email.trim().toLowerCase()
    const password = formValues.password.trim()

    if (!name || !email || !password) {
      setMessageType('error')
      setMessage('Please fill in all the required fields.')
      return
    }

    if (!validateEmail(email)) {
      setMessageType('error')
      setMessage('Please enter a valid email address.')
      return
    }

    if (password.length < 6) {
      setMessageType('error')
      setMessage('Password should be at least 6 characters long.')
      return
    }

    const existingUser = users.find((user) => user.email === email)
    if (existingUser) {
      setMessageType('error')
      setMessage('An account with this email already exists.')
      return
    }

    const newUser = {
      id: Date.now(),
      name,
      email,
      password,
    }

    addUser(newUser)
    setMessageType('success')
    setMessage('Signup successful! Please log in with your new account.')
    setFormValues({
      name: '',
      email: '',
      password: '',
    })
    setAction('Login')
  }

  const handleLogin = () => {
    const email = formValues.email.trim().toLowerCase()
    const password = formValues.password.trim()

    if (!email || !password) {
      setMessageType('error')
      setMessage('Please enter your email and password.')
      return
    }

    const matchedUser = users.find(
      (user) => user.email === email && user.password === password
    )

    if (!matchedUser) {
      setMessageType('error')
      setMessage('Invalid credentials. Please try again.')
      return
    }

    login({ name: matchedUser.name, email: matchedUser.email })
    setMessageType('success')
    setMessage(`Welcome back, ${matchedUser.name}!`)
    navigate('/portfolio')
  }

  const handlePrimaryAction = () => {
    if (action === 'Sign Up') {
      handleSignup()
    } else {
      handleLogin()
    }
  }

  const handleSecondaryAction = () => {
    if (action === 'Sign Up') {
      switchAction('Login')
    } else {
      switchAction('Sign Up')
    }
  }

  return (
    <div className='container'>
      <div className='header'>
        <div className='text'>{action}</div>
        <div className='subtitle'>Welcome to Project Pulse</div>
        <div className='underline'></div>
      </div>
      <Link to="/" className="back-link">
        ← Back to landing
      </Link>
      {message ? <div className={`message ${messageType}`}>{message}</div> : null}
      <div className="auth-body" key={action}>
        <div className='input'>  
          {action === "Login" ? <div></div> : (
            <div className='inputs'>
              <img src={user_icon} alt=" "/>
              <input type="text" placeholder='Username' value={formValues.name} onChange={updateField('name')} />
            </div>
          )}
          
          <div className='inputs'>
            <img src={email_icon} alt=" "/>
            <input type="email" placeholder='Email' value={formValues.email} onChange={updateField('email')} />
          </div>
          <div className='inputs'>
            <img src={password_icon} alt=" "/>
            <input type="password" placeholder='Password' value={formValues.password} onChange={updateField('password')} />
          </div>
        </div>

        {action === "Sign Up" ? <div></div> : <div className="forgot-password">Forgot Password? <span>Click Here! </span></div>}
        
        <div className="submit-container">
          <div
            className={`submit ${action === 'Sign Up' ? 'active' : 'inactive'}`}
            onClick={action === 'Sign Up' ? handlePrimaryAction : handleSecondaryAction}
          >
            Sign Up
          </div>
          <div
            className={`submit ${action === 'Login' ? 'active' : 'inactive'}`}
            onClick={action === 'Login' ? handlePrimaryAction : handleSecondaryAction}
          >
            Login
          </div>
        </div>
      </div>
    </div>
  )
}

export default LoginSignup
