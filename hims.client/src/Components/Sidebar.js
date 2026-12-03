import Button from '@mui/material/Button';
import { RxDashboard } from "react-icons/rx";
import { FaAngleRight } from "react-icons/fa6";
import { Link } from 'react-router-dom';
import { useState } from 'react';
import { LuFactory } from "react-icons/lu";
import { FaRegBuilding } from "react-icons/fa";
import { GoProjectRoadmap } from "react-icons/go";
import { FaBuildingUser } from "react-icons/fa6";
import { FaUserMd } from "react-icons/fa";

const Sidebar = ({ isOpen = true })=>{

    const [activeTab, setActiveTab] = useState(0);
    const [isToggleSubMenu, setIsToggleSubMenu] = useState(false);

    const isOpenSubMenu=(index)=>{
        setActiveTab(index);
        setIsToggleSubMenu(!isToggleSubMenu);
    }

    return (
        <>
            <div
                className="SidebarWrapper"
                style={{ display: isOpen ? 'block' : 'none' }}
            >
            <div className="Sidebar">
                <ul>
                    <li>
                        <Button className={`${activeTab===0 && isToggleSubMenu===true ? 'active' : ''}`} onClick={()=>isOpenSubMenu(0)}>
                            <span className='icon'><RxDashboard /></span>
                            Dashboard
                            <span className='arrow'><FaAngleRight /></span>
                        </Button>
                        <div className={`submenuWrapper ${activeTab===0 && isToggleSubMenu===true ? 'colapse' : 'colapsed'}`}>
                            <ul className='submenu'>
                                <li><Link to="#">Admin Dashboard</Link></li>
                                <li><Link to="/Dashboard">FrontOffice Dashboard</Link></li>
                                <li><Link to="#">Billing Dashboard</Link></li>
                                <li><Link to="#">Pharmacy Dashboard</Link></li>
                            </ul>
                        </div> 
                    </li>
                     <li>
                        <Button className={`${activeTab===1 && isToggleSubMenu===true ? 'active' : ''}`} onClick={()=>isOpenSubMenu(1)}>
                            <span className='icon'><LuFactory /></span>
                            Administration
                            <span className='arrow'><FaAngleRight /></span>
                        </Button>
                        <div className={`submenuWrapper ${activeTab===1 && isToggleSubMenu===true ? 'colapse' : 'colapsed'}`}>
                            <ul className='submenu'>
                                    <li><Link to="/MenuManagement">Menu Management</Link></li>
                                    <li><Link to="/ZoneManagement">Zone Management</Link></li>
                                <li><Link to="/UserRolesAndPermissions">Roles & Permission</Link></li>
                                <li><Link to="/UserInformation">User Information</Link></li>
                            </ul>
                        </div> 
                    </li> 
                     <li>
                        <Button className={`${activeTab===2 && isToggleSubMenu===true ? 'active' : ''}`} onClick={()=>isOpenSubMenu(2)}>
                            <span className='icon'><FaRegBuilding /></span>
                            Patient Search
                            <span className='arrow'><FaAngleRight /></span>
                        </Button>
                        <div className={`submenuWrapper ${activeTab===2 && isToggleSubMenu===true ? 'colapse' : 'colapsed'}`}>
                            <ul className='submenu'>
                                <li><Link to="/PatientsList">Patient List</Link></li>
                                <li><Link to="#">OutPatients</Link></li>
                                <li><Link to="#">InPatients</Link></li>
                                <li><Link to="/OnBedPatients">OnBed Patients</Link></li>
                            </ul>
                        </div> 
                    </li> 
                     <li>
                        <Button className={`${activeTab===3 && isToggleSubMenu===true ? 'active' : ''}`} onClick={()=>isOpenSubMenu(3)}>
                            <span className='icon'><GoProjectRoadmap /></span>
                            OutPatient
                            <span className='arrow'><FaAngleRight /></span>
                        </Button>
                        <div className={`submenuWrapper ${activeTab===3 && isToggleSubMenu===true ? 'colapse' : 'colapsed'}`}>
                            <ul className='submenu'>
                                <li><Link to="/OPCreate">Reg & OutPatient</Link></li>
                                <li><Link to="#">OutPatient Search</Link></li>
                            </ul>
                        </div> 
                    </li> 
                     <li>
                        <Button className={`${activeTab===4 && isToggleSubMenu===true ? 'active' : ''}`} onClick={()=>isOpenSubMenu(4)}>
                            <span className='icon'><FaBuildingUser /></span>
                            InPatient
                            <span className='arrow'><FaAngleRight /></span>
                        </Button>
                        <div className={`submenuWrapper ${activeTab===4 && isToggleSubMenu===true ? 'colapse' : 'colapsed'}`}>
                            <ul className='submenu'>
                                    <li><Link to="/IPCreate">InPatient</Link></li>
                                <li><Link to="#">InPatient Search</Link></li>
                            </ul>
                        </div> 
                    </li> 
                     <li>
                        <Button className={`${activeTab===5 && isToggleSubMenu===true ? 'active' : ''}`} onClick={()=>isOpenSubMenu(5)}>
                            <span className='icon'><LuFactory /></span>
                            Billing
                            <span className='arrow'><FaAngleRight /></span>
                        </Button>
                        <div className={`submenuWrapper ${activeTab===5 && isToggleSubMenu===true ? 'colapse' : 'colapsed'}`}>
                            <ul className='submenu'>
                                    <li><Link to="/OPBillingCreate">OP Billing</Link></li>
                                    <li><Link to="/IPBillingCreate">IP Billing</Link></li>
                                <li><Link to="/AdvanceFinalBill">Advance & Final Bill</Link></li>
                                <li><Link to="#">Due Bill Collection</Link></li>
                            </ul>
                        </div> 
                    </li> 
                     <li>
                        <Button className={`${activeTab===6 && isToggleSubMenu===true ? 'active' : ''}`} onClick={()=>isOpenSubMenu(6)}>
                            <span className='icon'><LuFactory /></span>
                            Discharges
                            <span className='arrow'><FaAngleRight /></span>
                        </Button>
                        <div className={`submenuWrapper ${activeTab===6 && isToggleSubMenu===true ? 'colapse' : 'colapsed'}`}>
                            <ul className='submenu'>
                                <li><Link to="#">Provisinal Bill</Link></li>
                                <li><Link to="#">Discharge Bill</Link></li>
                            </ul>
                        </div> 
                    </li> 
                     <li>
                        <Button className={`${activeTab===7 && isToggleSubMenu===true ? 'active' : ''}`} onClick={()=>isOpenSubMenu(7)}>
                            <span className='icon'><FaUserMd /></span>
                            Master Setup
                            <span className='arrow'><FaAngleRight /></span>
                        </Button>
                        <div className={`submenuWrapper ${activeTab===7 && isToggleSubMenu===true ? 'colapse' : 'colapsed'}`}>
                            <ul className='submenu'>
                                <li><Link to="/DoctorMaster">Doctor Master</Link></li>
                            </ul>
                        </div> 
                    </li>
                </ul>
            </div>
            </div>
        </>
    )

}

export default Sidebar;
