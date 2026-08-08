import React from 'react'
import { dotUser } from '../context/UserContext'

export default function User_iterfase() {
const {userData} = dotUser()
console.log(userData)
  return (
    <div>
        <h1>User iterfase</h1>
        
    </div>
  )
}
