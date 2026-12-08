// import React, { useState, useContext, useEffect } from 'react'
// import './Navbar.css'
// import { assets } from '../../assets/assets'
// import { Link, useNavigate, useLocation } from 'react-router-dom'
// import { StoreContext } from '../../context/StoreContext'

// const Navbar = ({ setShowLogin }) => {

//     const [menu, setMenu] = useState("home")
//     const [user, setUser] = useState(null)
//     const [showProfile, setShowProfile] = useState(false)
//     const [showSearch, setShowSearch] = useState(false)

//     const {
//         getTotalCartAmount,
//         searchTerm,
//         setSearchTerm
//     } = useContext(StoreContext)

//     const navigate = useNavigate()
//     const location = useLocation()

//     // Fetch logged-in user's profile
//     const fetchProfile = async () => {
//         const token = localStorage.getItem("token")

//         if (!token) {
//             setUser(null)
//             return
//         }

//         try {
//             const response = await fetch(
//                 "https://food-delivery-backend-a263.onrender.com/api/user/profile",
//                 {
//                     method: "GET",
//                     headers: {
//                         Authorization: token
//                     }
//                 }
//             )

//             const data = await response.json()

//             if (data.success) {
//                 setUser(data.user)
//             } else {
//                 setUser(null)
//             }

//         } catch (error) {
//             console.error("Profile fetch error:", error)
//             setUser(null)
//         }
//     }

//     // Update Navbar after login
//     useEffect(() => {
//         fetchProfile()

//         const handleAuthChange = () => {
//             fetchProfile()
//         }

//         window.addEventListener("auth-change", handleAuthChange)

//         return () => {
//             window.removeEventListener("auth-change", handleAuthChange)
//         }
//     }, [])

//     // Navigate to Home page sections
//     const handleSectionClick = (section, menuName) => {

//         setMenu(menuName)

//         // If already on Home page and same section is selected
//         if (
//             location.pathname === "/" &&
//             location.hash === `#${section}`
//         ) {
//             document.getElementById(section)?.scrollIntoView({
//                 behavior: "smooth"
//             })
//         } else {
//             // Navigate to Home page and selected section
//             navigate(`/#${section}`)
//         }
//     }

//     // Scroll to selected section after navigation
//     useEffect(() => {

//         if (location.pathname === "/" && location.hash) {

//             const sectionId = location.hash.substring(1)

//             const animationFrame = requestAnimationFrame(() => {
//                 document.getElementById(sectionId)?.scrollIntoView({
//                     behavior: "smooth"
//                 })
//             })

//             return () => cancelAnimationFrame(animationFrame)
//         }

//     }, [location.pathname, location.hash])

//     // Update active Navbar menu
//     useEffect(() => {

//         if (location.pathname === "/my-orders") {
//             setMenu("my-orders")
//         } else if (location.pathname === "/") {

//             if (location.hash === "#explore-menu") {
//                 setMenu("menu")
//             } else if (location.hash === "#app-download") {
//                 setMenu("mobile-app")
//             } else if (location.hash === "#footer") {
//                 setMenu("contact-us")
//             } else {
//                 setMenu("home")
//             }

//         }

//     }, [location.pathname, location.hash])

//     // Logout User
//     const handleLogout = () => {
//         localStorage.removeItem("token")
//         setUser(null)
//         setShowProfile(false)
//         setShowLogin(false)
//         navigate("/")
//     }

//     // Search food
//     const handleSearchChange = (e) => {
//         const value = e.target.value

//         setSearchTerm(value)

//         if (location.pathname !== "/") {
//             navigate("/")
//         }
//     }

//     // Clear search
//     const handleClearSearch = () => {
//         setSearchTerm("")
//     }

//     return (
//         <div className='navbar'>

//             {/* Logo */}
//             <Link to='/' onClick={() => setMenu("home")}>
//                 <img
//                     src={assets.logo}
//                     alt="Tomato"
//                     className="logo"
//                 />
//             </Link>

//             {/* Navbar Menu */}
//             <ul className="navbar-menu">

//                 <Link
//                     to='/'
//                     onClick={() => setMenu("home")}
//                     className={menu === "home" ? "active" : ""}
//                 >
//                     home
//                 </Link>

//                 <a
//                     href="/#explore-menu"
//                     onClick={(e) => {
//                         e.preventDefault()
//                         handleSectionClick("explore-menu", "menu")
//                     }}
//                     className={menu === "menu" ? "active" : ""}
//                 >
//                     menu
//                 </a>

//                 <a
//                     href="/#app-download"
//                     onClick={(e) => {
//                         e.preventDefault()
//                         handleSectionClick("app-download", "mobile-app")
//                     }}
//                     className={menu === "mobile-app" ? "active" : ""}
//                 >
//                     mobile-app
//                 </a>

//                 <a
//                     href="/#footer"
//                     onClick={(e) => {
//                         e.preventDefault()
//                         handleSectionClick("footer", "contact-us")
//                     }}
//                     className={menu === "contact-us" ? "active" : ""}
//                 >
//                     contact us
//                 </a>

//                 <Link
//                     to='/my-orders'
//                     onClick={() => setMenu("my-orders")}
//                     className={menu === "my-orders" ? "active" : ""}
//                 >
//                     My Orders
//                 </Link>

//             </ul>

//             <div className="navbar-right">

//                 {/* Search Button */}
//                 <button
//                     type="button"
//                     className="navbar-search-button"
//                     onClick={() => setShowSearch(!showSearch)}
//                     title="Search food"
//                 >
//                     <img
//                         src={assets.search_icon}
//                         alt="Search"
//                     />
//                 </button>

//                 {/* Search Input */}
//                 {showSearch && (
//                     <div className="navbar-search-box">

//                         <input
//                             type="text"
//                             placeholder="Search food..."
//                             value={searchTerm}
//                             onChange={handleSearchChange}
//                         />

//                         {searchTerm && (
//                             <button
//                                 type="button"
//                                 className="navbar-search-clear"
//                                 onClick={handleClearSearch}
//                             >
//                                 ×
//                             </button>
//                         )}

//                     </div>
//                 )}

//                 {/* Cart */}
//                 <div className="navbar-search-icon">

//                     <Link to='/cart'>
//                         <img
//                             src={assets.basket_icon}
//                             alt="Cart"
//                         />
//                     </Link>

//                     <div
//                         className={getTotalCartAmount() ? "" : "dot"}
//                     ></div>

//                 </div>

//                 {/* User Profile */}
//                 {user ? (

//                     <div className="navbar-user">

//                         <button
//                             className="navbar-profile-button"
//                             onClick={() => setShowProfile(!showProfile)}
//                         >
//                             {user.name}
//                             <span>⌄</span>
//                         </button>

//                         {showProfile && (

//                             <div className="navbar-profile-dropdown">

//                                 <p className="navbar-profile-name">
//                                     {user.name}
//                                 </p>

//                                 <p className="navbar-profile-email">
//                                     {user.email}
//                                 </p>

//                                 <hr />

//                                 <Link
//                                     to="/profile"
//                                     className="navbar-profile-link"
//                                     onClick={() => setShowProfile(false)}
//                                 >
//                                     Manage Profile
//                                 </Link>

//                                 <hr />

//                                 <button
//                                     className="navbar-logout-button"
//                                     onClick={handleLogout}
//                                 >
//                                     Logout
//                                 </button>

//                             </div>

//                         )}

//                     </div>

//                 ) : (

//                     <button onClick={() => setShowLogin(true)}>
//                         Sign In
//                     </button>

//                 )}

//             </div>

//         </div>
//     )
// }

// export default Navbar



import React, { useState, useContext, useEffect } from 'react'
import './Navbar.css'
import { assets } from '../../assets/assets'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { StoreContext } from '../../context/StoreContext'

const Navbar = ({ setShowLogin }) => {
    const [menu, setMenu] = useState("home")
    const [user, setUser] = useState(null)
    const [showProfile, setShowProfile] = useState(false)
    const [showSearch, setShowSearch] = useState(false)

    const { getTotalCartAmount, searchTerm, setSearchTerm } =
        useContext(StoreContext)

    const navigate = useNavigate()
    const location = useLocation()

    const fetchProfile = async () => {
        const token = localStorage.getItem("token")

        if (!token) {
            setUser(null)
            return
        }

        try {
            const response = await fetch(
                "https://food-delivery-backend-a263.onrender.com/api/user/profile",
                {
                    method: "GET",
                    headers: { Authorization: token }
                }
            )

            const data = await response.json()

            if (data.success) {
                setUser(data.user)
            } else {
                setUser(null)
            }
        } catch (error) {
            console.error("Profile fetch error:", error)
            setUser(null)
        }
    }

    useEffect(() => {
        fetchProfile()

        const handleAuthChange = () => fetchProfile()

        window.addEventListener("auth-change", handleAuthChange)

        return () => {
            window.removeEventListener("auth-change", handleAuthChange)
        }
    }, [])

    useEffect(() => {
        setShowProfile(false)
    }, [location.pathname])

    const handleSectionClick = (section, menuName) => {
        setMenu(menuName)

        if (
            location.pathname === "/" &&
            location.hash === `#${section}`
        ) {
            document.getElementById(section)?.scrollIntoView({
                behavior: "smooth"
            })
        } else {
            navigate(`/#${section}`)
        }
    }

    useEffect(() => {
        if (location.pathname === "/" && location.hash) {
            const sectionId = location.hash.substring(1)

            const animationFrame = requestAnimationFrame(() => {
                document.getElementById(sectionId)?.scrollIntoView({
                    behavior: "smooth"
                })
            })

            return () => cancelAnimationFrame(animationFrame)
        }
    }, [location.pathname, location.hash])

    useEffect(() => {
        if (location.pathname === "/my-orders") {
            setMenu("my-orders")
        } else if (location.pathname === "/") {
            if (location.hash === "#explore-menu") {
                setMenu("menu")
            } else if (location.hash === "#app-download") {
                setMenu("mobile-app")
            } else if (location.hash === "#footer") {
                setMenu("contact-us")
            } else {
                setMenu("home")
            }
        }
    }, [location.pathname, location.hash])

    const handleLogout = () => {
        const confirmLogout = window.confirm(
            "Are you sure you want to logout?"
        )

        if (!confirmLogout) return

        localStorage.removeItem("token")
        setUser(null)
        setShowProfile(false)
        setShowLogin(false)

        window.dispatchEvent(new Event("auth-change"))
        navigate("/")
    }

    const handleSearchChange = (e) => {
        const value = e.target.value
        setSearchTerm(value)

        if (location.pathname !== "/") {
            navigate("/")
        }
    }

    const handleClearSearch = () => setSearchTerm("")

    const closeProfile = () => setShowProfile(false)

    return (
        <div className='navbar'>

            <Link to='/' onClick={() => setMenu("home")}>
                <img
                    src={assets.logo}
                    alt="Tomato"
                    className="logo"
                />
            </Link>

            <ul className="navbar-menu">

                <Link
                    to='/'
                    onClick={() => setMenu("home")}
                    className={menu === "home" ? "active" : ""}
                >
                    home
                </Link>

                <a
                    href="/#explore-menu"
                    onClick={(e) => {
                        e.preventDefault()
                        handleSectionClick("explore-menu", "menu")
                    }}
                    className={menu === "menu" ? "active" : ""}
                >
                    menu
                </a>

                <a
                    href="/#app-download"
                    onClick={(e) => {
                        e.preventDefault()
                        handleSectionClick("app-download", "mobile-app")
                    }}
                    className={menu === "mobile-app" ? "active" : ""}
                >
                    mobile-app
                </a>

                <a
                    href="/#footer"
                    onClick={(e) => {
                        e.preventDefault()
                        handleSectionClick("footer", "contact-us")
                    }}
                    className={menu === "contact-us" ? "active" : ""}
                >
                    contact us
                </a>

                <Link
                    to='/my-orders'
                    onClick={() => setMenu("my-orders")}
                    className={menu === "my-orders" ? "active" : ""}
                >
                    My Orders
                </Link>

            </ul>

            <div className="navbar-right">

                {/* Search */}
                <button
                    type="button"
                    className="navbar-search-button"
                    onClick={() => setShowSearch(!showSearch)}
                    title="Search food"
                >
                    <img src={assets.search_icon} alt="Search" />
                </button>

                {showSearch && (
                    <div className="navbar-search-box">
                        <input
                            type="text"
                            placeholder="Search food..."
                            value={searchTerm}
                            onChange={handleSearchChange}
                        />

                        {searchTerm && (
                            <button
                                type="button"
                                className="navbar-search-clear"
                                onClick={handleClearSearch}
                            >
                                ×
                            </button>
                        )}
                    </div>
                )}

                {/* Cart */}
                <div className="navbar-search-icon">
                    <Link to='/cart'>
                        <img src={assets.basket_icon} alt="Cart" />
                    </Link>

                    <div className={getTotalCartAmount() ? "" : "dot"}></div>
                </div>

                {/* User Profile */}
                {user ? (
                    <div className="navbar-user">

                        <button
                            type="button"
                            className="navbar-profile-button"
                            onClick={() => setShowProfile(!showProfile)}
                        >
                            <span className="navbar-avatar">
                                {user.name?.charAt(0)?.toUpperCase() || "U"}
                            </span>

                            <span className="navbar-user-name">
                                {user.name}
                            </span>

                            <span>{showProfile ? "⌃" : "⌄"}</span>
                        </button>

                        {showProfile && (
                            <div className="navbar-profile-dropdown">

                                <div className="navbar-profile-header">
                                    <p className="navbar-profile-name">
                                        {user.name}
                                    </p>

                                    <p className="navbar-profile-email">
                                        {user.email}
                                    </p>
                                </div>

                                <hr />

                                <Link
                                    to="/profile"
                                    className="navbar-profile-link"
                                    onClick={closeProfile}
                                >
                                    <span>👤</span> My Profile
                                </Link>

                                <Link
                                    to="/my-orders"
                                    className="navbar-profile-link"
                                    onClick={closeProfile}
                                >
                                    <span>📦</span> My Orders
                                </Link>

                                <Link
                                    to="/addresses"
                                    className="navbar-profile-link"
                                    onClick={closeProfile}
                                >
                                    <span>📍</span> Saved Addresses
                                </Link>

                                <Link
                                    to="/wishlist"
                                    className="navbar-profile-link"
                                    onClick={closeProfile}
                                >
                                    <span>❤️</span> My Wishlist
                                </Link>

                                <Link
                                    to="/payment-methods"
                                    className="navbar-profile-link"
                                    onClick={closeProfile}
                                >
                                    <span>💳</span> Payment Methods
                                </Link>

                                <Link
                                    to="/notifications"
                                    className="navbar-profile-link"
                                    onClick={closeProfile}
                                >
                                    <span>🔔</span> Notifications
                                </Link>

                                <Link
                                    to="/change-password"
                                    className="navbar-profile-link"
                                    onClick={closeProfile}
                                >
                                    <span>🔒</span> Change Password
                                </Link>

                                <hr />

                                <button
                                    type="button"
                                    className="navbar-logout-button"
                                    onClick={handleLogout}
                                >
                                    <span>↪</span> Logout
                                </button>

                            </div>
                        )}

                    </div>
                ) : (
                    <button onClick={() => setShowLogin(true)}>
                        Sign In
                    </button>
                )}

            </div>
        </div>
    )
}

export default Navbar
