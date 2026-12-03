import { Link } from "react-router-dom";
import { useState, useRef } from "react";
import TextField from '@mui/material/TextField';
import FormControl from '@mui/material/FormControl';
import { styled } from '@mui/material/styles';
import { FaBed } from "react-icons/fa";
import MenuItem from '@mui/material/MenuItem';
import InputLabel from '@mui/material/InputLabel';
import Select from '@mui/material/Select';
import { BsArrowsFullscreen } from "react-icons/bs";
import FormGroup from '@mui/material/FormGroup';
import FormControlLabel from '@mui/material/FormControlLabel';
import Checkbox from '@mui/material/Checkbox';
import Modal from '@mui/material/Modal';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { BiSolidSave } from "react-icons/bi";
import { FaRegWindowClose } from "react-icons/fa";
import { Divider } from '@mui/material';
import { GrEdit } from "react-icons/gr";
import Button from '@mui/material/Button';
import Pagination from '@mui/material/Pagination';
import { IoSearchOutline } from "react-icons/io5";
import { DemoContainer } from '@mui/x-date-pickers/internals/demo';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import Autocomplete from '@mui/material/Autocomplete';
import PatientsList from "../PatientSearch/PatientsList";
import { DataGrid } from '@mui/x-data-grid';
import Paper from '@mui/material/Paper';


const BillingCreate = () => {


    const SPstyle = {
        position: 'absolute',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        width: 900,
        height: '325px !important',
        bgcolor: 'background.paper',
        border: '1px solid #ddd',
        boxShadow: 24,
        p: 2,
    };

    const GDstyle = {
        position: 'absolute',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        width: 500,
        height: '390px !important',
        bgcolor: 'background.paper',
        border: '1px solid #ddd',
        boxShadow: 24,
        p: 2,
    };

    const Vstyle = {
        position: 'absolute',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        width: 600,
        height: '330px !important',
        bgcolor: 'background.paper',
        border: '1px solid #ddd',
        boxShadow: 24,
        p: 2,
    };


    const [open1, setOpen1] = useState(false);
    const handleOpen1 = () => setOpen1(true);
    const handleClose1 = () => setOpen1(false);

    const [open2, setOpen2] = useState(false);
    const handleOpen2 = () => setOpen2(true);
    const handleClose2 = () => setOpen2(false);

    const [open3, setOpen3] = useState(false);
    const handleOpen3 = () => setOpen3(true);
    const handleClose3 = () => setOpen3(false);


    const elementRef = useRef(null);
    const toggleFullscreen = () => {
        if (!document.fullscreenElement) {
            // Enter fullscreen
            elementRef.current.requestFullscreen().catch((err) => {
                console.error(`Error attempting to enable fullscreen: ${err.message}`);
            });
        } else {
            // Exit fullscreen
            document.exitFullscreen();
        }
    };


    const PatientsList = [
        { label: 'OP2605123, 23039303, 8989898989, Mr. William', Id: 1 },
        { label: 'OP2605124, 23039304, 8989898989, Mr. Shiva Prakesh', Id: 2 },
        { label: 'OP2605125, 23039305, 8989898989, Mr. Prashant', Id: 3 },]

    const VillageList = [
        { label: 'Miyapur', Id: 1 },
        { label: 'Hyderabad', Id: 2 },
        { label: 'Ranga Reddy', Id: 3 },]

    /*Registration DropDowns*/
    const [SelectHospitalType, setSelectHospitalType] = useState('');
    const [SelectPrefixType, setSelectPrefixType] = useState('');
    const [SelectGenderType, setSelectGenderType] = useState('');
    const [SelectReligionType, setSelectReligionType] = useState('');
    const [SelectOccupationType, setSelectOccupationType] = useState('');
    const [SelectEducationType, setSelectEducationType] = useState('');
    const [SelectStaffType, setSelectStaffType] = useState('');
    const [SelectWorkCompanyType, setSelectWorkCompanyType] = useState('');
    const [SelectBloodGroupType, setSelectBloodGroupType] = useState('');
    const [SelectMartialType, setSelectMartialType] = useState('');

    /*OutPatient DropDowns*/
    const [SelectConsultantType, setSelectConsultantType] = useState('');
    const [SelectDepartmentType, setSelectDepartmentType] = useState('');
    const [SelectCompanyType, setSelectCompanyType] = useState('');
    const [SelectPatientSourceType, setSelectPatientSourceType] = useState('');
    const [SelectOPTypeType, setSelectOPTypeType] = useState('');
    const [SelectVisitHourType, setSelectVisitHourType] = useState('');
    const [SelectReferralByType, setSelectReferralByType] = useState('');
    const [SelectReferralTypeType, setSelectReferralTypeType] = useState('');
    const [SelectRelationType, setSelectRelationType] = useState('');
    const [SelectBillTypeType, setSelectBillTypeType] = useState('');
    const [SelectPatientCategoryType, setSelectPatientCategoryType] = useState('');
    const [SelectAuthorizedByType, setSelectAuthorizedByType] = useState('');
    const [SelectPaymodeTypeType, setSelectPaymodeTypeType] = useState('');
    const [SelectBankNameType, setSelectBankNameType] = useState('');
    const [SelectUPITypeType, setSelectUPITypeType] = useState('');

    const rows = [];

    const columns = [
        { field: 'serialNo', headerName: 'SNo.', width: 60 },
        { field: 'serviceName', headerName: 'Investigation/Service Name', width: 240 },
        { field: 'qty', headerName: 'Qty', type: 'number', width: 70 },
        { field: 'fee', headerName: 'Fee', type: 'number', width: 90 },
        { field: 'amount', headerName: 'Amount', type: 'number', width: 100 },
        { field: 'serviceCategory', headerName: 'Service Category', width: 170 },
        { field: 'serviceType', headerName: 'Service Type', width: 150 },
        { field: 'serviceCode', headerName: 'Ser.Code', width: 90 },
        { field: 'discPercentage', headerName: 'Disc%', type: 'number', width: 80 },
        { field: 'discRs', headerName: 'Disc Rs', type: 'number', width: 90 },
        { field: 'status', headerName: 'Status', width: 90 },
        { field: 'nabl', headerName: 'NABL', width: 70 },
        { field: 'tat', headerName: 'TAT', width: 70 },
    ];

    const paginationModel = { page: 0, pageSize: 5 };

    return (
        <>
            <div className="right-content">

                <div className="breadcrumb flat" style={{ marginTop: "10px", marginBottom: "0px" }}>
                    <Link href="#">Home</Link>
                    <Link href="#">Billing</Link>
                    <Link href="#" className="active">OP Billing</Link>
                </div>

                <div className="col-sm-12">
                    <div className="card shadow border-0" ref={elementRef} style={{ background: '#fff', padding: '10px', margin: "0px 0px" }}>
                        <div className="row">
                            <div className="col-sm-7">
                                <h3 className="hd  text-primary" style={{ marginTop: "10px", marginBottom: "10px", width: "100% !important" }}>OP / IP Services & Investigation Billing</h3>
                            </div>
                            <div className="col-sm-1">

                            </div>
                            <div className="col-sm-1">

                            </div>
                            <div className="col-sm-1">

                            </div>
                            <div className="col-sm-2 d-flex justify-content-end">
                                <button color="warning" style={{ fontSize: '15px', padding: '0px', border: 'none', background: 'transparent', marginBottom: '5px' }} onClick={toggleFullscreen}><BsArrowsFullscreen /></button>
                            </div>
                        </div>
                        <Divider style={{ border: "1px solid dimgray" }} />
                        <div className="col-sm-12" style={{ marginTop: "10px" }} >
                            <div className="row">
                                <div className="col-sm-5">
                                    <div className="row">
                                        <div className="col-sm-6">
                                            <InputLabel className="Mandatory-text">Patient No</InputLabel>
                                            <Autocomplete
                                                disablePortal
                                                options={PatientsList}
                                                size='small'
                                                renderInput={(params) => <TextField {...params} />}
                                            />
                                        </div>
                                        <div className="col-sm-6">
                                            <InputLabel className="Mandatory-text">UHID No. </InputLabel>
                                            <FormControl className="W-100">
                                                <TextField variant="outlined" size="small" />
                                            </FormControl>
                                        </div>
                                    </div>
                                </div>
                                <div className="col-sm-4">
                                    <div className="row">
                                        <div className="col-sm-3">
                                            <InputLabel className="Mandatory-text">Prefix</InputLabel>
                                            <FormControl className="W-100">
                                                <TextField variant="outlined" size="small" required />
                                            </FormControl>
                                        </div>
                                        <div className="col-sm-9">
                                            <InputLabel className="Mandatory-text">Patient Name</InputLabel>
                                            <FormControl className="W-100">
                                                <TextField variant="outlined" size="small" required />
                                            </FormControl>
                                        </div>
                                    </div>
                                </div>
                                <div className="col-sm-3">
                                    <div className="row">
                                        <div className="col-sm-12">
                                            <InputLabel>Bill Date</InputLabel>
                                            <FormControl className="W-100">
                                                <TextField placeholder="DD-MM-YYYY HH:MM" variant="outlined" size="small" />
                                            </FormControl>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="col-sm-12" style={{ marginTop: "10px" }} >
                            <div className="row">
                                <div className="col-sm-5">
                                    <div className="row">
                                        <div className="col-sm-6">
                                            <InputLabel className="Mandatory-text">Consultant</InputLabel>
                                            <FormControl size="small" className="W-100">
                                                <Select labelId="SelectConsultantType" value={SelectConsultantType} onChange={(e) => setSelectConsultantType(e.target.value)}>
                                                    <MenuItem value=""><em>None</em></MenuItem>
                                                    <MenuItem value={1} selected>Dr. Ramesh (General Medicine)</MenuItem>
                                                    <MenuItem value={2} selected>Dr. Suresh (General Surgery)</MenuItem>
                                                </Select>
                                            </FormControl>
                                        </div>
                                        <div className="col-sm-6">
                                            <InputLabel className="Mandatory-text">Department</InputLabel>
                                            <FormControl size="small" className="W-100">
                                                <Select labelId="SelectDepartmentType" value={SelectDepartmentType} onChange={(e) => setSelectDepartmentType(e.target.value)}>
                                                    <MenuItem value=""><em>None</em></MenuItem>
                                                    <MenuItem value={1} selected>General Medicine</MenuItem>
                                                    <MenuItem value={2} selected>General Surgery</MenuItem>
                                                </Select>
                                            </FormControl>
                                        </div>
                                    </div>
                                </div>
                                <div className="col-sm-4">
                                    <div className="row">
                                        <div className="col-sm-4">
                                            <InputLabel className="Mandatory-text">Gender</InputLabel>
                                            <FormControl size="small" className="W-100">
                                                <Select labelId="SelectGenderType" value={SelectGenderType} onChange={(e) => setSelectGenderType(e.target.value)}>
                                                    <MenuItem value=""><em>None</em></MenuItem>
                                                    <MenuItem value={1} selected>Male</MenuItem>
                                                    <MenuItem value={2} selected>Female</MenuItem>
                                                    <MenuItem value={3} selected>Others</MenuItem>
                                                </Select>
                                            </FormControl>
                                        </div>
                                        <div className="col-sm-2">
                                            <InputLabel>Age </InputLabel>
                                            <FormControl className="W-100">
                                                <TextField variant="outlined" size="small" />
                                            </FormControl>
                                        </div>
                                        <div className="col-sm-2 text-center">
                                            <InputLabel>Y </InputLabel>
                                            <FormControl className="W-100">
                                                <TextField variant="outlined" size="small" />
                                            </FormControl>
                                        </div>
                                        <div className="col-sm-2 text-center">
                                            <InputLabel>M </InputLabel>
                                            <FormControl className="W-100">
                                                <TextField variant="outlined" size="small" />
                                            </FormControl>
                                        </div>
                                        <div className="col-sm-2 text-center">
                                            <InputLabel>D </InputLabel>
                                            <FormControl className="W-100">
                                                <TextField variant="outlined" size="small" />
                                            </FormControl>
                                        </div>
                                    </div>
                                </div>
                                <div className="col-sm-3">
                                    <div className="row">
                                        <div className="col-sm-6">
                                            <InputLabel>Bill No.</InputLabel>
                                            <FormControl className="W-100">
                                                <TextField variant="outlined" size="small" />
                                            </FormControl>
                                        </div>
                                        <div className="col-sm-6">
                                            <InputLabel>OP Number</InputLabel>
                                            <FormControl className="W-100">
                                                <TextField variant="outlined" size="small" />
                                            </FormControl>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="col-sm-12" style={{ marginTop: "10px" }} >
                            <div className="row">
                                <div className="col-sm-5">
                                    <div className="row">
                                        <div className="col-sm-6">
                                            <InputLabel className="Mandatory-text">Receipt Type</InputLabel>
                                            <FormControl size="small" className="W-100">
                                                <Select labelId="SelectConsultantType" value={SelectConsultantType} onChange={(e) => setSelectConsultantType(e.target.value)}>
                                                    <MenuItem value=""><em>None</em></MenuItem>
                                                    <MenuItem value={1} selected>Dr. Ramesh (General Medicine)</MenuItem>
                                                    <MenuItem value={2} selected>Dr. Suresh (General Surgery)</MenuItem>
                                                </Select>
                                            </FormControl>
                                        </div>
                                        <div className="col-sm-6">
                                            <InputLabel>Paymode</InputLabel>
                                            <FormControl className="W-100">
                                                <TextField variant="outlined" size="small" />
                                            </FormControl>
                                        </div>
                                    </div>
                                </div>
                                <div className="col-sm-4">
                                    <div className="row">
                                        <div className="col-sm-8">
                                            <InputLabel>Company</InputLabel>
                                            <FormControl className="W-100">
                                                <TextField variant="outlined" size="small" />
                                            </FormControl>
                                        </div>
                                        <div className="col-sm-4">
                                            <InputLabel>Category</InputLabel>
                                            <FormControl className="W-100">
                                                <TextField variant="outlined" size="small" />
                                            </FormControl>
                                        </div>
                                    </div>
                                </div>
                                <div className="col-sm-3">
                                    <div className="col-sm-12">
                                        <InputLabel>Patient Category</InputLabel>
                                        <FormControl className="W-100">
                                            <TextField variant="outlined" size="small" />
                                        </FormControl>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="col-sm-12" style={{ marginTop: "10px" }} >
                            <div className="row">
                                <div className="col-sm-5">
                                    <div className="row">
                                        <div className="col-sm-6">
                                            <InputLabel>Diagnosis</InputLabel>
                                            <FormControl className="W-100">
                                                <TextField variant="outlined" size="small" />
                                            </FormControl>
                                        </div>
                                        <div className="col-sm-6">
                                            <InputLabel>Date Of Adminission</InputLabel>
                                            <FormControl className="W-100">
                                                <TextField placeholder="DD-MM-YYYY HH:MM" variant="outlined" size="small" />
                                            </FormControl>
                                        </div>
                                    </div>
                                </div>
                                <div className="col-sm-4">
                                    <div className="row">
                                        <div className="col-sm-8">
                                            <InputLabel>Ward</InputLabel>
                                            <FormControl className="W-100">
                                                <TextField variant="outlined" size="small" />
                                            </FormControl>
                                        </div>
                                        <div className="col-sm-4">
                                            <InputLabel>Ward Type</InputLabel>
                                            <FormControl className="W-100">
                                                <TextField variant="outlined" size="small" />
                                            </FormControl>
                                        </div>
                                    </div>
                                </div>
                                <div className="col-sm-3">
                                    <div className="row">
                                        <div className="col-sm-12">
                                            <InputLabel>Authorized By</InputLabel>
                                            <FormControl className="W-100">
                                                <TextField variant="outlined" size="small" />
                                            </FormControl>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="col-sm-12" style={{ marginTop: "10px" }} >
                            <div className="row">
                                <div className="col-sm-5">
                                    <div className="row">
                                        <div className="col-sm-12">
                                            <InputLabel>Referal</InputLabel>
                                            <FormControl className="W-100">
                                                <TextField variant="outlined" size="small" />
                                            </FormControl>
                                        </div>
                                    </div>
                                </div>
                                <div className="col-sm-4">
                                    <div className="row">
                                        <div className="col-sm-12">
                                            <InputLabel>Remarks</InputLabel>
                                            <FormControl className="W-100">
                                                <TextField variant="outlined" size="small" />
                                            </FormControl>
                                        </div>
                                    </div>
                                </div>
                                <div className="col-sm-3">
                                    <div className="row">
                                        <div className="col-sm-6">
                                            <InputLabel>PKg Inc/Exc</InputLabel>
                                            <FormControl className="W-100">
                                                <TextField variant="outlined" size="small" />
                                            </FormControl>
                                        </div>
                                        <div className="col-sm-6">
                                            <Button size="small" variant="contained" color="primary" style={{ width: "100%", marginTop:"20px" }}>Lab History</Button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="row" style={{ marginTop: "15px" }}>
                            <div className="col-sm-3">
                                <h3 className="hd text-primary" style={{ marginTop: "10px", marginBottom: "10px", width: "100% !important" }}>Service Heads with Fee Details </h3>
                            </div>
                            <div className="col-sm-2">

                            </div>
                            <div className="col-sm-2">

                            </div>
                            <div className="col-sm-3">

                            </div>
                            <div className="col-sm-2">

                            </div>
                        </div>
                        <Divider style={{ border: "1px solid dimgray", marginTop: "0px" }} />
                        <div className="col-sm-12" style={{ marginTop: "15px" }} >
                            <div className="row">
                                <div className="col-sm-12">
                                    <div className="row">
                                        <div className="col-sm-1">
                                            <InputLabel>S.No</InputLabel>
                                            <FormControl className="W-100">
                                                <TextField variant="outlined" size="small" />
                                            </FormControl>
                                        </div>
                                        <div className="col-sm-2">
                                            <InputLabel>Investigation/Service Name</InputLabel>
                                            <FormControl className="W-100">
                                                <TextField variant="outlined" size="small" />
                                            </FormControl>
                                        </div>
                                        <div className="col-sm-1">
                                            <InputLabel>Qty</InputLabel>
                                            <FormControl className="W-100">
                                                <TextField variant="outlined" size="small" />
                                            </FormControl>
                                        </div>
                                        <div className="col-sm-1">
                                            <InputLabel>Fee</InputLabel>
                                            <FormControl className="W-100">
                                                <TextField variant="outlined" size="small" />
                                            </FormControl>
                                        </div>
                                        <div className="col-sm-1">
                                            <InputLabel>Amount</InputLabel>
                                            <FormControl className="W-100">
                                                <TextField variant="outlined" size="small" />
                                            </FormControl>
                                        </div>
                                        <div className="col-sm-2">
                                            <InputLabel>Service Category</InputLabel>
                                            <FormControl className="W-100">
                                                <TextField variant="outlined" size="small" />
                                            </FormControl>
                                        </div>
                                        <div className="col-sm-2">
                                            <InputLabel>Service Type</InputLabel>
                                            <FormControl className="W-100">
                                                <TextField variant="outlined" size="small" />
                                            </FormControl>
                                        </div>
                                        <div className="col-sm-1">
                                            <InputLabel>Ser.Code</InputLabel>
                                            <FormControl className="W-100">
                                                <TextField variant="outlined" size="small" />
                                            </FormControl>
                                        </div>
                                        <div className="col-sm-1">
                                            <Button size="small" variant="contained" color="primary" style={{ width: "100%", marginTop:"20px", }}>Add</Button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="col-sm-12" style={{ marginTop: "15px" }} >
                            <div className="col-sm-12">
                                <div>
                                    <Paper sx={{ height: 400, width: '100%' }}>
                                        <DataGrid
                                            rows={rows}
                                            columns={columns}
                                            initialState={{ pagination: { paginationModel } }}
                                            pageSizeOptions={[5, 10]}
                                            checkboxSelection
                                            sx={{ border: 0 }}
                                        />
                                    </Paper>
                                </div>
                            </div>
                        </div>
                        <div className="col-sm-12" style={{ marginTop: "25px" }} >
                            <div className="row">
                                <div className="col-sm-4">
                                    <div className="row">
                                        <div className="col-sm-12">

                                        </div>
                                    </div>
                                </div>
                                <div className="col-sm-4">
                                    <div className="row">
                                        <div className="col-sm-4">
                                            <Button size="small" variant="contained" color="primary" style={{ width: "100%" }}>Rept. View</Button>
                                        </div>
                                        <div className="col-sm-4">
                                            <Button onClick={handleOpen3} size="small" variant="contained" color="primary" style={{ width: "100%" }}>Pay & Save</Button>
                                            <Modal
                                                open={open3}
                                                onClose={handleClose3}
                                                aria-labelledby="modal-modal-title1"
                                                aria-describedby="modal-modal-description1"
                                            >
                                                <Box sx={SPstyle} className="ModelBoxx" style={{ padding: "15px;", height: "auto" }}>
                                                    <Typography id="modal-modal-title1" variant="h6" component="h2">
                                                        <h3 className="hd  text-primary" style={{ marginTop: "10px", marginBottom: "10px", width: "100% !important" }}>Pay & Save</h3>
                                                    </Typography>
                                                    <Divider style={{ border: "1px solid dimgray", marginTop: "5px" }} />
                                                    <Typography id="modal-modal-description1" sx={{ mt: 2 }}>
                                                        <div className="col-sm-12">
                                                            <div className="row">
                                                                <div className="col-sm-2">
                                                                    <b>Grand Total :</b>
                                                                </div>
                                                                <div className="col-sm-2">
                                                                    <b>Gross Amount :</b>
                                                                </div>
                                                                <div className="col-sm-2">
                                                                    <b>Disc Amount :</b>
                                                                </div>
                                                                <div className="col-sm-2">
                                                                    <b>Net Amount :</b>
                                                                </div>
                                                                <div className="col-sm-2">
                                                                    <b className="text-danger">Due Amount :</b>
                                                                </div>
                                                                <div className="col-sm-2">
                                                                    <b>Credit Amount :</b>
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <div className="col-sm-12" style={{ marginTop: "25px" }}>
                                                            <div className="row">
                                                                <div className="col-sm-2">
                                                                    <InputLabel>Bill Type</InputLabel>
                                                                    <FormControl size="small" className="W-100">
                                                                        <Select labelId="SelectBillTypeType" value={SelectBillTypeType} onChange={(e) => setSelectBillTypeType(e.target.value)}>
                                                                            <MenuItem value=""><em>None</em></MenuItem>
                                                                            <MenuItem value={1} selected>Cash</MenuItem>
                                                                            <MenuItem value={2} selected>Credit</MenuItem>
                                                                        </Select>
                                                                    </FormControl>
                                                                </div>
                                                                <div className="col-sm-2">
                                                                    <InputLabel>Paymode Type</InputLabel>
                                                                    <FormControl size="small" className="W-100">
                                                                        <Select labelId="SelectPaymodeTypeType" value={SelectPaymodeTypeType} onChange={(e) => setSelectPaymodeTypeType(e.target.value)}>
                                                                            <MenuItem value=""><em>None</em></MenuItem>
                                                                            <MenuItem value={1} selected>Cash</MenuItem>
                                                                            <MenuItem value={2} selected>Card</MenuItem>
                                                                            <MenuItem value={3} selected>UPI</MenuItem>
                                                                        </Select>
                                                                    </FormControl>
                                                                </div>
                                                                <div className="col-sm-2">
                                                                    <InputLabel>Cash Amount</InputLabel>
                                                                    <FormControl className="W-100">
                                                                        <TextField variant="outlined" size="small" />
                                                                    </FormControl>
                                                                </div>
                                                                <div className="col-sm-2">
                                                                    <InputLabel>Card Amount</InputLabel>
                                                                    <FormControl className="W-100">
                                                                        <TextField variant="outlined" size="small" />
                                                                    </FormControl>
                                                                </div>
                                                                <div className="col-sm-2">
                                                                    <InputLabel>UPI Amount</InputLabel>
                                                                    <FormControl className="W-100">
                                                                        <TextField variant="outlined" size="small" />
                                                                    </FormControl>
                                                                </div>
                                                                <div className="col-sm-2">
                                                                    <InputLabel>Due Amount</InputLabel>
                                                                    <FormControl className="W-100">
                                                                        <TextField variant="outlined" size="small" />
                                                                    </FormControl>
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <div className="col-sm-12" style={{ marginTop: "25px" }}>
                                                            <div className="row">
                                                                <div className="col-sm-3">
                                                                    <InputLabel>Bank Name</InputLabel>
                                                                    <FormControl size="small" className="W-100">
                                                                        <Select labelId="SelectBankNameType" value={SelectBankNameType} onChange={(e) => setSelectBankNameType(e.target.value)}>
                                                                            <MenuItem value=""><em>None</em></MenuItem>
                                                                            <MenuItem value={1} selected>Punjab Bank</MenuItem>
                                                                            <MenuItem value={2} selected>Sbi</MenuItem>
                                                                            <MenuItem value={3} selected>Hdfc</MenuItem>
                                                                        </Select>
                                                                    </FormControl>
                                                                </div>
                                                                <div className="col-sm-3">
                                                                    <InputLabel>UPI</InputLabel>
                                                                    <FormControl size="small" className="W-100">
                                                                        <Select labelId="SelectUPITypeType" value={SelectUPITypeType} onChange={(e) => setSelectUPITypeType(e.target.value)}>
                                                                            <MenuItem value=""><em>None</em></MenuItem>
                                                                            <MenuItem value={1} selected>Phone Pay</MenuItem>
                                                                            <MenuItem value={2} selected>Gpay</MenuItem>
                                                                            <MenuItem value={3} selected>Paytm</MenuItem>
                                                                        </Select>
                                                                    </FormControl>
                                                                </div>
                                                                <div className="col-sm-3">
                                                                    <InputLabel>Transaction No</InputLabel>
                                                                    <FormControl className="W-100">
                                                                        <TextField variant="outlined" size="small" />
                                                                    </FormControl>
                                                                </div>
                                                                <div className="col-sm-3">

                                                                </div>
                                                            </div>
                                                        </div>
                                                        <Divider style={{ border: "1px solid dimgray", marginTop: "10px" }} />
                                                        <div className="col-sm-12 d-flex justify-content-end" style={{ marginTop: "10px" }}>
                                                            <Button style={{ marginRight: "10px" }} onClick={handleClose3} size="small" variant="contained" color="primary" startIcon={<BiSolidSave />}>Save</Button>
                                                            <Button onClick={handleClose3} size="small" variant="contained" color="error" startIcon={<FaRegWindowClose />}>Cancel</Button>
                                                        </div>
                                                    </Typography>
                                                </Box>
                                            </Modal>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>


            </div>
        </>
    )
}

export default BillingCreate;
