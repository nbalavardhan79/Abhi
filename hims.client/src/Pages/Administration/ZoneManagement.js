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
import { MdDriveFolderUpload } from "react-icons/md";


const ZoneManagement = () => {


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

    const VisuallyHiddenInput = styled('input')({
        clip: 'rect(0 0 0 0)',
        clipPath: 'inset(50%)',
        height: 1,
        overflow: 'hidden',
        position: 'absolute',
        bottom: 0,
        left: 0,
        whiteSpace: 'nowrap',
        width: 1,
    });

    const [file, setFile] = useState()
    function getFile(event) {
        setFile(URL.createObjectURL(event.target.files[0]))
    }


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


    const UMRList = [
        { label: '23039303, 8989898989, Mr. William', Id: 1 },
        { label: '23039304, 8989898989, Mr. Shiva Prakesh', Id: 2 },
        { label: '23039305, 8989898989, Mr. Prashant', Id: 3 },]

    const VillageList = [
        { label: 'Miyapur', Id: 1 },
        { label: 'Hyderabad', Id: 2 },
        { label: 'Ranga Reddy', Id: 3 },]



    return (
        <>
            <div className="right-content">

                <div className="breadcrumb flat" style={{ marginTop: "10px", marginBottom: "0px" }}>
                    <Link href="#">Home</Link>
                    <Link href="#">Administration</Link>
                    <Link href="#" className="active">Zone Management</Link>
                </div>

                <div className="col-sm-12">
                    <div className="card shadow border-0" ref={elementRef} style={{ background: '#fff', padding: '10px', margin: "0px 0px" }}>
                        <div className="row">
                            <div className="col-sm-3">
                                <h3 className="hd  text-primary" style={{ marginTop: "10px", marginBottom: "10px", width: "100% !important" }}>Zone Management</h3>
                            </div>
                            <div className="col-sm-2">

                            </div>
                            <div className="col-sm-2">

                            </div>
                            <div className="col-sm-3">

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
                                        <div className="col-sm-3">
                                            <InputLabel className="Mandatory-text">Zone Code</InputLabel>
                                            <FormControl className="W-100">
                                                <TextField variant="outlined" size="small" required />
                                            </FormControl>
                                        </div>
                                        <div className="col-sm-9">
                                            <InputLabel className="Mandatory-text">Zone Name</InputLabel>
                                            <FormControl className="W-100">
                                                <TextField variant="outlined" size="small" required />
                                            </FormControl>
                                        </div>
                                    </div>
                                </div>
                                <div className="col-sm-3">
                                    <div className="row">
                                        <div className="col-sm-6">
                                            <InputLabel>Aadhar No. </InputLabel>
                                            <FormControl className="W-100">
                                                <TextField variant="outlined" size="small" />
                                            </FormControl>
                                        </div>
                                        <div className="col-sm-6">

                                        </div>
                                    </div>
                                </div>
                                <div className="col-sm-4">
                                    <div className="row">
                                        <div className="col-sm-12">
                                            <InputLabel>Email </InputLabel>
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
                                        <div className="col-sm-3">
                                            <InputLabel>Z_EXDAY</InputLabel>
                                            <FormControl className="W-100">
                                                <TextField variant="outlined" size="small" />
                                            </FormControl>
                                        </div>
                                        <div className="col-sm-3">
                                            <InputLabel>Z_STMRP</InputLabel>
                                            <FormControl className="W-100">
                                                <TextField variant="outlined" size="small" />
                                            </FormControl>
                                        </div>
                                        <div className="col-sm-3">
                                            <InputLabel>Z_EXPON</InputLabel>
                                            <FormControl className="W-100">
                                                <TextField variant="outlined" size="small" />
                                            </FormControl>
                                        </div>
                                        <div className="col-sm-3">
                                            <InputLabel>Z_FLAG</InputLabel>
                                            <FormControl className="W-100">
                                                <TextField variant="outlined" size="small" />
                                            </FormControl>
                                        </div>
                                    </div>
                                </div>
                                <div className="col-sm-3">
                                    <div className="row">
                                        <div className="col-sm-6">

                                        </div>
                                        <div className="col-sm-6">

                                        </div>
                                    </div>
                                </div>
                                <div className="col-sm-4">
                                    <div className="row">
                                        <div className="col-sm-6">

                                        </div>
                                        <div className="col-sm-6">

                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="col-sm-12" style={{ marginTop: "10px" }} >
                            <div className="row">
                                <div className="col-sm-5">
                                    <div className="row">
                                        <div className="col-sm-4">

                                        </div>
                                        <div className="col-sm-4">
                                            <InputLabel className="Mandatory-text">Phone No</InputLabel>
                                            <FormControl className="W-100">
                                                <TextField variant="outlined" size="small" />
                                            </FormControl>
                                        </div>
                                        <div className="col-sm-4">
                                            <InputLabel>Emergency No.</InputLabel>
                                            <FormControl className="W-100">
                                                <TextField variant="outlined" size="small" />
                                            </FormControl>
                                        </div>
                                    </div>
                                </div>
                                <div className="col-sm-3">
                                    <div className="row">
                                        <div className="col-sm-4">

                                        </div>
                                        <div className="col-sm-8">

                                        </div>
                                    </div>
                                </div>
                                <div className="col-sm-4">
                                    <div className="row">
                                        <div className="col-sm-6">
                                            <InputLabel>Ref By</InputLabel>
                                            <FormControl className="W-100">
                                                <TextField variant="outlined" size="small" />
                                            </FormControl>
                                        </div>
                                        <div className="col-sm-6">
                                            <InputLabel>Old UHID / UMR No</InputLabel>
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
                                        <div className="col-sm-3">
                                            <InputLabel className="Mandatory-text">Reg Fee</InputLabel>
                                            <FormControl className="W-100">
                                                <TextField variant="outlined" size="small" />
                                            </FormControl>
                                        </div>
                                        <div className="col-sm-9">
                                            <InputLabel className="Mandatory-text">Area / Address</InputLabel>
                                            <FormControl className="W-100">
                                                <TextField variant="outlined" size="small" />
                                            </FormControl>
                                        </div>
                                    </div>
                                </div>
                                <div className="col-sm-3">
                                    <div className="row">
                                        <div className="col-sm-6">
                                            <InputLabel>Village</InputLabel>
                                            <Autocomplete
                                                disablePortal
                                                options={VillageList}
                                                size='small'
                                                renderInput={(params) => <TextField {...params} />}
                                            />
                                        </div>
                                        <div className="col-sm-6">
                                            <InputLabel>Mandal</InputLabel>
                                            <FormControl className="W-100">
                                                <TextField variant="outlined" size="small" />
                                            </FormControl>
                                        </div>
                                    </div>
                                </div>
                                <div className="col-sm-4">
                                    <div className="row">
                                        <div className="col-sm-6">
                                            <InputLabel>District</InputLabel>
                                            <FormControl className="W-100">
                                                <TextField variant="outlined" size="small" />
                                            </FormControl>
                                        </div>
                                        <div className="col-sm-6">
                                            <InputLabel>State</InputLabel>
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
                                <div className="col-sm-12">
                                    <div className="row">
                                        <div className="col-sm-6">
                                            
                                        </div>
                                        <div className="col-sm-6">
                                            <div className="UserLogo">
                                                <img src={file} alt="" />
                                            </div>
                                            <div className="d-flex justify-content-center">
                                                <Button className="W-80" component="label" role={undefined} size="small" variant="contained" color="success" tabIndex={-1} startIcon={<MdDriveFolderUpload />}>Upload Image<VisuallyHiddenInput type="file" onChange={getFile} /></Button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="row" style={{ marginTop: "15px" }}>
                            <div className="col-sm-3">
                                <h3 className="hd text-primary" style={{ marginTop: "10px", marginBottom: "10px", width: "100% !important" }}>OutPatient Consultation </h3>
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
                                <div className="col-sm-5">
                                    <div className="row">
                                        <div className="col-sm-6">

                                        </div>
                                        <div className="col-sm-6">

                                        </div>
                                    </div>
                                </div>
                                <div className="col-sm-3">
                                    <div className="row">
                                        <div className="col-sm-5">

                                        </div>
                                        <div className="col-sm-3">
                                            <InputLabel>T.No.</InputLabel>
                                            <FormControl className="W-100">
                                                <TextField variant="outlined" size="small" />
                                            </FormControl>
                                        </div>
                                        <div className="col-sm-4">

                                        </div>
                                    </div>
                                </div>
                                <div className="col-sm-4">
                                    <div className="row">
                                        <div className="col-sm-4">

                                        </div>
                                        <div className="col-sm-4">

                                        </div>
                                        <div className="col-sm-4">
                                            <InputLabel>IP No.</InputLabel>
                                            <FormControl className="W-100">
                                                <TextField variant="outlined" size="small" />
                                            </FormControl>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="col-sm-12" style={{ marginTop: "15px" }} >
                            <div className="row">
                                <div className="col-sm-5">
                                    <div className="row">
                                        <div className="col-sm-6">

                                        </div>
                                        <div className="col-sm-6">

                                        </div>
                                    </div>
                                </div>
                                <div className="col-sm-3">
                                    <div className="row">
                                        <div className="col-sm-7">

                                        </div>
                                        <div className="col-sm-5">

                                        </div>
                                    </div>
                                </div>
                                <div className="col-sm-4">
                                    <div className="row">
                                        <div className="col-sm-4">
                                            <InputLabel>OP Number</InputLabel>
                                            <FormControl className="W-100">
                                                <TextField variant="outlined" size="small" />
                                            </FormControl>
                                        </div>
                                        <div className="col-sm-4">
                                            <InputLabel>OP Date</InputLabel>
                                            <FormControl className="W-100">
                                                <TextField placeholder="DD-MM-YYYY" variant="outlined" size="small" />
                                            </FormControl>
                                        </div>
                                        <div className="col-sm-4">
                                            <InputLabel>Valid Upto</InputLabel>
                                            <FormControl className="W-100">
                                                <TextField placeholder="DD-MM-YYYY" variant="outlined" size="small" />
                                            </FormControl>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="col-sm-12" style={{ marginTop: "15px" }} >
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
                                            <InputLabel>PRO Name</InputLabel>
                                            <FormControl className="W-100">
                                                <TextField variant="outlined" size="small" />
                                            </FormControl>
                                        </div>
                                    </div>
                                </div>
                                <div className="col-sm-3">
                                    <div className="row">
                                        <div className="col-sm-8">
                                            <InputLabel>Guardian</InputLabel>
                                            <FormControl className="W-100">
                                                <TextField variant="outlined" size="small" />
                                            </FormControl>
                                        </div>
                                        <div className="col-sm-4">
                                            <Button onClick={handleOpen1} size="small" variant="contained" color="primary" style={{ width: "100%", marginTop: "15px" }}>Details</Button>
                                            <Modal
                                                open={open1}
                                                onClose={handleClose1}
                                                aria-labelledby="modal-modal-title1"
                                                aria-describedby="modal-modal-description1"
                                            >
                                                <Box sx={GDstyle} className="ModelBoxx" style={{ padding: "15px;", height: "auto" }}>
                                                    <Typography id="modal-modal-title1" variant="h6" component="h2">
                                                        <h3 className="hd  text-primary" style={{ marginTop: "10px", marginBottom: "10px", width: "100% !important" }}>Guardian Details</h3>
                                                    </Typography>
                                                    <Divider style={{ border: "1px solid dimgray", marginTop: "5px" }} />
                                                    <Typography id="modal-modal-description1" sx={{ mt: 2 }}>
                                                        <div className="col-sm-12">
                                                            <div className="row">
                                                                <div className="col-sm-4">

                                                                </div>
                                                                <div className="col-sm-2">
                                                                    <InputLabel>Age</InputLabel>
                                                                    <FormControl className="W-100">
                                                                        <TextField variant="outlined" size="small" />
                                                                    </FormControl>
                                                                </div>
                                                                <div className="col-sm-3">
                                                                    <InputLabel>Age Unit</InputLabel>
                                                                    <FormControl className="W-100">
                                                                        <TextField variant="outlined" size="small" />
                                                                    </FormControl>
                                                                </div>
                                                                <div className="col-sm-3">
                                                                    <InputLabel>Gender</InputLabel>
                                                                    <FormControl className="W-100">
                                                                        <TextField variant="outlined" size="small" />
                                                                    </FormControl>
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <div className="col-sm-12" style={{ marginTop: "15px" }}>
                                                            <div className="row">
                                                                <div className="col-sm-6">
                                                                    <InputLabel>Phone no</InputLabel>
                                                                    <FormControl className="W-100">
                                                                        <TextField variant="outlined" size="small" />
                                                                    </FormControl>
                                                                </div>
                                                                <div className="col-sm-6">
                                                                    <InputLabel>Aadhar Number</InputLabel>
                                                                    <FormControl className="W-100">
                                                                        <TextField variant="outlined" size="small" />
                                                                    </FormControl>
                                                                </div>

                                                            </div>
                                                        </div>
                                                        <div className="col-sm-12" style={{ marginTop: "15px" }}>
                                                            <div className="row">
                                                                <div className="col-sm-6">
                                                                    <InputLabel>Education</InputLabel>
                                                                    <FormControl className="W-100">
                                                                        <TextField variant="outlined" size="small" />
                                                                    </FormControl>
                                                                </div>
                                                                <div className="col-sm-6">
                                                                    <InputLabel>Occupation</InputLabel>
                                                                    <FormControl className="W-100">
                                                                        <TextField variant="outlined" size="small" />
                                                                    </FormControl>
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <div className="col-sm-12" style={{ marginTop: "15px" }}>
                                                            <div className="row">
                                                                <div className="col-sm-12">
                                                                    <InputLabel>Address / Area</InputLabel>
                                                                    <FormControl className="W-100">
                                                                        <TextField variant="outlined" size="small" />
                                                                    </FormControl>
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <Divider style={{ border: "1px solid dimgray", marginTop: "10px" }} />
                                                        <div className="col-sm-12 d-flex justify-content-end" style={{ marginTop: "10px" }}>
                                                            <Button onClick={handleClose1} size="small" variant="contained" color="error" startIcon={<FaRegWindowClose />}>Close</Button>
                                                        </div>
                                                    </Typography>
                                                </Box>
                                            </Modal>
                                        </div>
                                    </div>
                                </div>
                                <div className="col-sm-4">
                                    <div className="row">
                                        <div className="col-sm-6">

                                        </div>
                                        <div className="col-sm-3">
                                            <InputLabel>Disc In %</InputLabel>
                                            <FormControl className="W-100">
                                                <TextField variant="outlined" size="small" />
                                            </FormControl>
                                        </div>
                                        <div className="col-sm-3">
                                            <InputLabel>Disc In Rs</InputLabel>
                                            <FormControl className="W-100">
                                                <TextField variant="outlined" size="small" />
                                            </FormControl>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="col-sm-12" style={{ marginTop: "15px" }} >
                            <div className="row">
                                <div className="col-sm-5">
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

                                    </div>
                                </div>
                                <div className="col-sm-4">
                                    <div className="row">
                                        <div className="col-sm-4">
                                            <InputLabel>Gross Amount</InputLabel>
                                            <FormControl className="W-100">
                                                <TextField variant="outlined" size="small" />
                                            </FormControl>
                                        </div>
                                        <div className="col-sm-4">
                                            <InputLabel>Disc Amount</InputLabel>
                                            <FormControl className="W-100">
                                                <TextField variant="outlined" size="small" />
                                            </FormControl>
                                        </div>
                                        <div className="col-sm-4">
                                            <InputLabel>Net Amount</InputLabel>
                                            <FormControl className="W-100">
                                                <TextField variant="outlined" size="small" />
                                            </FormControl>
                                        </div>
                                    </div>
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
                                            <Button size="small" variant="contained" color="primary" style={{ width: "100%" }}>OP Review</Button>
                                        </div>
                                        <div className="col-sm-4">
                                            <Button size="small" variant="contained" color="primary" style={{ width: "100%" }}>IP Review</Button>
                                        </div>
                                        <div className="col-sm-4">
                                            <Button onClick={handleOpen2} size="small" variant="contained" color="primary" style={{ width: "100%" }}>Vitals</Button>
                                            <Modal
                                                open={open2}
                                                onClose={handleClose2}
                                                aria-labelledby="modal-modal-title1"
                                                aria-describedby="modal-modal-description1"
                                            >
                                                <Box sx={Vstyle} className="ModelBoxx" style={{ padding: "15px;", height: "auto" }}>
                                                    <Typography id="modal-modal-title1" variant="h6" component="h2">
                                                        <h3 className="hd  text-primary" style={{ marginTop: "10px", marginBottom: "10px", width: "100% !important" }}>Vital Rates</h3>
                                                    </Typography>
                                                    <Divider style={{ border: "1px solid dimgray", marginTop: "5px" }} />
                                                    <Typography id="modal-modal-description1" sx={{ mt: 2 }}>
                                                        <div className="col-sm-12">
                                                            <div className="row">
                                                                <div className="col-sm-3">
                                                                    <InputLabel>Pulse Rate</InputLabel>
                                                                    <FormControl className="W-100">
                                                                        <TextField variant="outlined" size="small" />
                                                                    </FormControl>
                                                                </div>
                                                                <div className="col-sm-3">
                                                                    <InputLabel>BP</InputLabel>
                                                                    <FormControl className="W-100">
                                                                        <TextField variant="outlined" size="small" />
                                                                    </FormControl>
                                                                </div>
                                                                <div className="col-sm-3">
                                                                    <InputLabel>Resp. Rate</InputLabel>
                                                                    <FormControl className="W-100">
                                                                        <TextField variant="outlined" size="small" />
                                                                    </FormControl>
                                                                </div>
                                                                <div className="col-sm-3">
                                                                    <InputLabel>SPO2</InputLabel>
                                                                    <FormControl className="W-100">
                                                                        <TextField variant="outlined" size="small" />
                                                                    </FormControl>
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <div className="col-sm-12" style={{ marginTop: "15px" }}>
                                                            <div className="row">
                                                                <div className="col-sm-3">
                                                                    <InputLabel>Temp</InputLabel>
                                                                    <FormControl className="W-100">
                                                                        <TextField variant="outlined" size="small" />
                                                                    </FormControl>
                                                                </div>
                                                                <div className="col-sm-3">
                                                                    <InputLabel>Weight</InputLabel>
                                                                    <FormControl className="W-100">
                                                                        <TextField variant="outlined" size="small" />
                                                                    </FormControl>
                                                                </div>
                                                                <div className="col-sm-3">
                                                                    <InputLabel>Height</InputLabel>
                                                                    <FormControl className="W-100">
                                                                        <TextField variant="outlined" size="small" />
                                                                    </FormControl>
                                                                </div>
                                                                <div className="col-sm-3">
                                                                    <InputLabel>BMI</InputLabel>
                                                                    <FormControl className="W-100">
                                                                        <TextField variant="outlined" size="small" />
                                                                    </FormControl>
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <div className="col-sm-12" style={{ marginTop: "15px" }}>
                                                            <div className="row">
                                                                <div className="col-sm-3">
                                                                    <InputLabel>GRBS</InputLabel>
                                                                    <FormControl className="W-100">
                                                                        <TextField variant="outlined" size="small" />
                                                                    </FormControl>
                                                                </div>
                                                                <div className="col-sm-3">

                                                                </div>
                                                                <div className="col-sm-3">

                                                                </div>
                                                                <div className="col-sm-3">

                                                                </div>
                                                            </div>
                                                        </div>
                                                        <Divider style={{ border: "1px solid dimgray", marginTop: "10px" }} />
                                                        <div className="col-sm-12 d-flex justify-content-end" style={{ marginTop: "10px" }}>
                                                            <Button onClick={handleClose2} size="small" variant="contained" color="error" startIcon={<FaRegWindowClose />}>Close</Button>
                                                        </div>
                                                    </Typography>
                                                </Box>
                                            </Modal>
                                        </div>
                                    </div>
                                </div>
                                <div className="col-sm-4">
                                    <div className="row">
                                        <div className="col-sm-4">
                                            <Button size="small" variant="contained" color="primary" style={{ width: "100%" }}>Rept. View</Button>
                                        </div>
                                        <div className="col-sm-4">
                                            <Button size="small" variant="contained" color="primary" style={{ width: "100%" }}>Card View</Button>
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

                                                                </div>
                                                                <div className="col-sm-2">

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

                                                                </div>
                                                                <div className="col-sm-3">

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

export default ZoneManagement;