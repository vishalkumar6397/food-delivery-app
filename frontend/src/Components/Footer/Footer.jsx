import React from 'react'
import './Footer.css'
import { assets } from '../../assets/assets'

const Footer = () => {
  return (
    <div className='footer' id='footer'>
     <div className="footer-content">

        <div className="footer-content-left">
            <img src={assets.logo} alt=""/>
            <p>Tomato is a modern food delivery platform designed to make ordering
    your favorite meals simple, fast, and convenient. Explore a diverse
    selection of delicious dishes and enjoy a seamless online ordering
    experience.</p>
            <div className="footer-social-icons">
                <img src={assets.facebook_icon} alt="" />
                <img src={assets.twitter_icon}alt="" />
                <img src={assets.linkedin_icon} alt="" />
            </div>
        </div>

        <div className="footer-content-center">
            <h2>COMPANY</h2>
              <ul>
                 <li>Home</li>
                 <li>About us</li>
                 <li>Delivery</li>
                 <li>Privacy policy</li>
              </ul>
        </div>

        <div className="footer-content-right">
               <h2>GET IN TOUCH</h2>
              <ul>
                <li> Phone no. +91 6397342060</li>
                <li> Email:Vishalkumarmtr6397@gmail.com</li>
              </ul>
        </div>
        </div>
        <hr/>
        <p className="footer-copyright"> Copyright 2026 © Tomoto.com - All Right Reserved.</p>
    </div>
  )
}

export default Footer