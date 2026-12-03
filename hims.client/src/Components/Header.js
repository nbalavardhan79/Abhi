import React,{useEffect, useState} from 'react'
import { Link } from "react-router-dom";
import Short_logo from '../Assets/Images/logo/logo.png'
import User_Image from '../Assets/Images/users/user1.jpg'
import Button from '@mui/material/Button';
import { MdMenuOpen } from "react-icons/md";
import { MdOutlineMessage } from "react-icons/md";
import { IoMdNotificationsOutline } from "react-icons/io";

import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import ListItemIcon from '@mui/material/ListItemIcon';
import { IoLogOutOutline } from "react-icons/io5";
import { MdAccountCircle } from "react-icons/md";
import { IoShieldHalfSharp } from "react-icons/io5";
import Divider from '@mui/material/Divider';
import { useNavigate } from "react-router-dom";

const Header=({ toggleSidebar })=>{
    const navigate = useNavigate();
    // message, messageType and isLoading were unused and removed to fix lint warnings
    const [userName, setUserName] = useState('');
    const [anchorEl, setAnchorEl] = useState(null);
    const [isOpenNotificationdrop, setisOpenNotificationDrop] = useState(false);

    const openMyAcc = Boolean(anchorEl);
    const openNotification = Boolean(isOpenNotificationdrop);

    const handleOpenMyAccDrop = (event) => {
        setAnchorEl(event.currentTarget);
    };
    const handleCloseMyAccDrop = () => {
        setAnchorEl(null);
    };

    useEffect(() => {
        const nameFromStorage = localStorage.getItem("userName");
        if (nameFromStorage) {
            setUserName(nameFromStorage);
        } else {
            setUserName('David Willims');
        }
    }, []);

    const handleLogout = async () => {

        handleCloseMyAccDrop();
        try {
            await fetch('/api/User/logout', { method: 'POST' });

            // Clear authentication data
            localStorage.removeItem("token");
            localStorage.removeItem("authToken");
            localStorage.removeItem("userName");
            localStorage.removeItem("userId");
            localStorage.removeItem("compId");
            sessionStorage.clear();
            navigate("/", { replace: true });
            window.location.reload(); 
        } catch (error) {
            console.error("Logout failed:", error);
        }
    };



    const handleOpenNotificationDrop = () => {
        setisOpenNotificationDrop(true);
    };
    const handleCloseNotificationDrop = () => {
        setisOpenNotificationDrop(false);
    };


    return (
        <>
            <header className="d-flex align-items-center">
                <div className="container-fluid w-100">
                    <div className="col-sm-12">
                        <div className="row d-flex align-items-center">
                            <div className="col-sm-2 part1">
                                <Link to={'/Dashboard'} title="HIMS" className="d-flex align-items-center LogoBrand">
                                    <img src={Short_logo} alt=''/>
                                </Link>
                            </div>

                            <div className="col-sm-1 d-flex align-items-center part2">
                                <Button className="rounded-circle" onClick={toggleSidebar}><MdMenuOpen/></Button>
                            </div>

                            <div className="col-sm-9 d-flex align-items-center justify-content-end part3">
                                <Button className="rounded-circle" style={{marginRight:"15px"}}><MdOutlineMessage/></Button>
                                <div className='DropDownWrapper position-relative'>
                                <Button className="rounded-circle" style={{marginRight:"15px"}} onClick={handleOpenNotificationDrop}><IoMdNotificationsOutline/></Button>
                                    <Menu
                                        anchorEl={isOpenNotificationdrop}
                                        className='Notification_Icon dropdown_list'
                                        id="Notification_Icon"
                                        open={openNotification}
                                        onClose={handleCloseNotificationDrop}
                                        onClick={handleCloseNotificationDrop}
                                        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
                                        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
                                    >
                                        <div className='head'>
                                            <h4>Notifications (10)</h4>
                                        </div>
                                        <Divider />
                                        <MenuItem onClick={handleCloseNotificationDrop}>
                                            <ListItemIcon>
                                                <MdAccountCircle />
                                            </ListItemIcon>
                                            My Notifications
                                        </MenuItem>
                                        <MenuItem onClick={handleCloseNotificationDrop}>
                                            <ListItemIcon>
                                                <IoShieldHalfSharp />
                                            </ListItemIcon>
                                            Reset Password
                                        </MenuItem>
                                            <MenuItem onClick={handleCloseNotificationDrop} style={{color : "red"}}>
                                            <ListItemIcon>
                                                <IoLogOutOutline  style={{color : "red"}}/>
                                            </ListItemIcon>
                                            Logout
                                        </MenuItem>
                                    </Menu>
                                </div>
                                <div className="myAccWrapper">
                                    <Button className="myAcc d-flex align-items-center" onClick={handleOpenMyAccDrop}>
                                        <div className="userImg">
                                            <span className="rounded-circle">
                                                <img src={User_Image} alt=''/>
                                            </span>
                                        </div>
                                        <div className="userInfo">
                                            <h4>{userName}</h4>
                                            <p>Front Office</p>
                                        </div>
                                    </Button>
                                    <Menu
                                        anchorEl={anchorEl}
                                        id="account-menu"
                                        open={openMyAcc}
                                        onClose={handleCloseMyAccDrop}
                                        onClick={handleCloseMyAccDrop}
                                        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
                                        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
                                    >
                                        <MenuItem onClick={handleCloseMyAccDrop}>
                                        <ListItemIcon>
                                            <MdAccountCircle />
                                        </ListItemIcon>
                                        My Account
                                        </MenuItem>
                                        <MenuItem onClick={handleCloseMyAccDrop}>
                                        <ListItemIcon>
                                            <IoShieldHalfSharp />
                                        </ListItemIcon>
                                        Reset Password
                                        </MenuItem>
                                        <MenuItem onClick={handleLogout} style={{color : "red"}}>
                                        <ListItemIcon>
                                            <IoLogOutOutline  style={{color : "red"}}/>
                                            </ListItemIcon>
                                            Logout
                                        </MenuItem>
                                    </Menu>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                </div>
            </header>
        </>
    )
}

export default Header;
