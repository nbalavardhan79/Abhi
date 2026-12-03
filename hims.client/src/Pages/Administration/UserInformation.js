import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import FormControl from '@mui/material/FormControl';
import Select from '@mui/material/Select';
import Button from '@mui/material/Button';
import Modal from '@mui/material/Modal';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';
import OutlinedInput from '@mui/material/OutlinedInput';
import InputAdornment from '@mui/material/InputAdornment';
import { DataGrid } from '@mui/x-data-grid';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import { BsBuildingAdd } from 'react-icons/bs';
import { FaRegWindowClose } from 'react-icons/fa';
import { GrEdit } from 'react-icons/gr';
import { BiSolidSave } from 'react-icons/bi';

const modalStyle = {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    width: 1100,
    maxHeight: '90vh',
    overflow: 'auto',
    bgcolor: 'background.paper',
    border: '1px solid #ddd',
    boxShadow: 24,
    p: 2,
};

const getProp = (item, ...keys) => {
    if (item == null) return undefined;
    for (const k of keys) {
        if (Object.prototype.hasOwnProperty.call(item, k)) return item[k];
    }
    return undefined;
};

const UserInformation = () => {
    const [users, setUsers] = useState([]);
    const [open1, setOpen1] = useState(false);
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [totalCount, setTotalCount] = useState(0);

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const handleOpenModal = () => setOpen1(true);
    const handleCloseModal = () => setOpen1(false);

    const fetchUsers = useCallback(() => {
        setLoading(true);
        setError(null);
        fetch(`/api/User/Users?page=${page}&pageSize=${pageSize}`)
            .then((res) => {
                if (!res.ok) throw new Error('Failed to fetch users');
                return res.json();
            })
            .then((data) => {
                const rawItems = data.items ?? [];
                const normalized = rawItems.map((item, index) => {
                    const id = getProp(item, 'id', 'Id');
                    const userId = getProp(item, 'userId', 'USER_ID', 'useR_ID', 'user_id');
                    const userName = getProp(item, 'userName', 'USER_NAME', 'useR_NAME', 'user_name');
                    const discLmt = getProp(item, 'discLmt', 'DISC_LMT', 'disC_LMT');
                    const userDesg = getProp(item, 'userDesg', 'USER_DESG', 'useR_DESG');
                    const userDeptsec = getProp(item, 'userDeptsec', 'USER_DEPTSEC', 'useR_DEPTSEC');
                    const userGS = getProp(item, 'ModuleName', 'MODULENAME', 'moduleName');
                    return {
                        id: id != null ? id : `row-${index}`,
                        userId,
                        userName,
                        discLmt,
                        userDesg,
                        userDeptsec,
                        userGS
                    };
                });
                setUsers(normalized);
                setTotalCount(data.totalCount ?? 0);

            })
            .catch((err) => {
                console.error(err);
                setError(err.message);
                setUsers([]);
                setTotalCount(0);
            })
            .finally(() => setLoading(false));
    }, [page, pageSize]);

    useEffect(() => {
        fetchUsers();
    }, [fetchUsers]);

    const columns = [
        { field: 'id', headerName: 'Id', width: 80 },
        {
            field: 'userId',
            headerName: 'USER CODE',
            flex: 1,
            minWidth: 120,
            valueGetter: (value, row) => value ?? row?.userId ?? row?.USER_ID ?? row?.uSER_ID ?? '',
        },
        {
            field: 'userName',
            headerName: 'USERNAME',
            flex: 1,
            minWidth: 120,
            valueGetter: (value, row) => value ?? row?.userName ?? row?.USER_NAME ?? row?.uSER_NAME ?? '',
        },
        {
            field: 'userGS',
            headerName: 'MODULE',
            flex: 1,
            minWidth: 120,
            valueGetter: (value, row) => value ?? row?.userGS ?? row?.USER_DS ?? row?.useR_GS ?? '',
        },
        {
            field: 'userDesg',
            headerName: 'DESIGNATION',
            flex: 1,
            minWidth: 120,
            valueGetter: (value, row) => value ?? row?.userDesg ?? row?.USER_DESG ?? row?.useR_DESG ?? '',
        },
        {
            field: 'userDeptsec',
            headerName: 'DEPARTMENT',
            flex: 1,
            minWidth: 120,
            valueGetter: (value, row) => value ?? row?.userDeptsec?? row?.USER_DEPTSEC ?? row?.useR_DEPTSEC ?? '',
        },
        {
            field: 'discLmt',
            headerName: 'DISCOUNT LIMIT',
            width: 120,
            valueGetter: (value, row) => value ?? row?.discLmt ?? row?.DISC_LMT ?? row?.dISC_LMT ?? '',
        },
        {
            field: 'actions',
            headerName: 'Action',
            width: 80,
            sortable: false,
            renderCell: () => (
                <IconButton size="small" color="warning" title="Edit" aria-label="Edit">
                    <GrEdit />
                </IconButton>
            ),
        },
    ];
    
    const [selectModuleType, setSelectModuleType] = useState('');
    const [selectDesignationType, setSelectDesignationType] = useState('');
    const [selectDepartmentType, setSelectDepartmentType] = useState('');
    const [selectHospitalType, setSelectHospitalType] = useState('');
    const [selectEmpStatus, setSelectEmpStatus] = useState('');
    const [showPassword, setShowPassword] = useState(false);

    const handleClickShowPassword = () => setShowPassword((show) => !show);
    const preventDefault = (e) => e.preventDefault();
    
    return (
        <>
            <div className="right-content">
                <div className="breadcrumb flat" style={{marginBottom:"0px"}}>
                    <Link href="#">Home</Link>
                    <Link href="#">Administration</Link>
                    <Link href="#" className="active">User Information</Link>
                </div>

                <div className="col-sm-12">
                    <div className="card shadow border-0">
                        <div className="row">
                            <div className="col-sm-6">
                                <h3 className="hd"  style={{marginTop:"10px",marginBottom:"10px",width:"100% !important"}}>Users List</h3>
                            </div>
                            <div className="col-sm-6 d-flex justify-content-end mb-2">
                                <Button onClick={handleOpenModal} size="small" variant="outlined" color="primary" startIcon={<BsBuildingAdd />}>Create User</Button>
                                <Modal
                                    open={open1}
                                    onClose={handleCloseModal}
                                    aria-labelledby="modal-modal-title1"
                                    aria-describedby="modal-modal-description1"
                                >
                                    <Box sx={modalStyle} className="ModelBoxx">
                                        <Typography id="modal-modal-title1" variant="h6" component="h2">
                                            <h3 className="hd"  style={{marginTop:"10px",marginBottom:"10px",width:"100% !important"}}>User Information Creation</h3>
                                        </Typography>
                                        <Divider style={{border:"1px solid dimgray",marginTop:"5px"}}/>
                                        <Typography id="modal-modal-description1" sx={{ mt: 2 }}>
                                            <div className="col-sm-12">
                                                <div className="row">
                                                    <div className="col-sm-12">
                                                        <div className="row">
                                                            <div className="col-sm-2">
                                                                <FormControl className="W-100">
                                                                    <TextField variant="outlined" size="small" placeholder="U001" disabled/>
                                                                </FormControl>
                                                            </div>
                                                            <div className="col-sm-4">
                                                                <FormControl className="W-100">
                                                                    <TextField label="Username" variant="outlined" size="small" placeholder="Ex. Rajesh Kumar"/>
                                                                </FormControl>
                                                            </div>
                                                            <div className="col-sm-3">
                                                                <FormControl variant="outlined" size="small" className="W-100">
                                                                    <InputLabel htmlFor="outlined-adornment-password">Password</InputLabel>
                                                                    <OutlinedInput
                                                                        id="outlined-adornment-password"
                                                                        type={showPassword ? 'text' : 'password'}
                                                                        endAdornment={
                                                                        <InputAdornment position="end">
                                                                            <IconButton
                                                                            aria-label={
                                                                                showPassword ? 'hide the password' : 'display the password'
                                                                            }
                                                                            onClick={handleClickShowPassword}
                                                                            onMouseDown={preventDefault}
                                                                            onMouseUp={preventDefault}
                                                                            edge="end"
                                                                            >
                                                                            {showPassword ? <VisibilityOff /> : <Visibility />}
                                                                            </IconButton>
                                                                        </InputAdornment>
                                                                        }
                                                                        label="Password"
                                                                    />
                                                                    </FormControl>
                                                            </div>
                                                            <div className="col-sm-3">
                                                                <FormControl size="small" className="W-100">
                                                                    <InputLabel id="SelectModuleType">Module</InputLabel>
                                                                        <Select labelId="SelectModuleType" value={selectModuleType} label="Module" onChange={(e)=>setSelectModuleType(e.target.value)}>
                                                                            <MenuItem value=""><em>None</em></MenuItem>
                                                                            <MenuItem value={1}>Admin</MenuItem>
                                                                            <MenuItem value={2}>Manager</MenuItem>
                                                                            <MenuItem value={3}>Receiption</MenuItem>
                                                                            <MenuItem value={4}>Billing</MenuItem>
                                                                            <MenuItem value={5}>Central Lab</MenuItem>
                                                                            <MenuItem value={6}>MRD</MenuItem>
                                                                            <MenuItem value={7}>Central Pharmacy</MenuItem>
                                                                            <MenuItem value={8}>General Pharmacy</MenuItem>
                                                                            <MenuItem value={9}>Stores</MenuItem>
                                                                            <MenuItem value={10}>Discharge Summary</MenuItem>
                                                                            <MenuItem value={11}>Operation</MenuItem>
                                                                        </Select>
                                                                </FormControl>
                                                            </div>
                                                            <div className="col-sm-3" style={{marginTop:"20px"}}>
                                                                <FormControl size="small" className="W-100">
                                                                    <InputLabel id="SelectDesignationType">Designation</InputLabel>
                                                                        <Select labelId="SelectDesignationType" value={selectDesignationType} label="Designation" onChange={(e)=>setSelectDesignationType(e.target.value)}>
                                                                            <MenuItem value=""><em>None</em></MenuItem>
                                                                            <MenuItem value={1}>Auditor</MenuItem>
                                                                            <MenuItem value={2}>Lab Technician</MenuItem>
                                                                            <MenuItem value={3}>Managing Director</MenuItem>
                                                                            <MenuItem value={4}>Pharmacist</MenuItem>
                                                                        </Select>
                                                                </FormControl>
                                                            </div>
                                                            <div className="col-sm-3" style={{marginTop:"20px"}}>
                                                                <FormControl size="small" className="W-100">
                                                                    <InputLabel id="SelectDepartmentType">Department</InputLabel>
                                                                        <Select labelId="SelectDepartmentType" value={selectDepartmentType} label="Department" onChange={(e)=>setSelectDepartmentType(e.target.value)}>
                                                                            <MenuItem value=""><em>None</em></MenuItem>
                                                                            <MenuItem value={1}>General Medicine</MenuItem>
                                                                            <MenuItem value={2}>General Surgury</MenuItem>
                                                                        </Select>
                                                                </FormControl>
                                                            </div>
                                                            <div className="col-sm-6" style={{ marginTop: "20px" }}>
                                                                <FormControl className="W-100">
                                                                    <TextField label="Description" variant="outlined" size="small" />
                                                                </FormControl>
                                                            </div>
                                                            <div className="col-sm-3" style={{marginTop:"20px"}}>
                                                                <FormControl className="W-100">
                                                                    <TextField label="Discount Limit" type="number" variant="outlined" size="small" placeholder="Ex. 0 To 100"/>
                                                                </FormControl>
                                                            </div>
                                                            <div className="col-sm-3" style={{marginTop:"20px"}}>
                                                                <FormControl size="small" className="W-100">
                                                                    <InputLabel id="SelectEmpStatus">User Status</InputLabel>
                                                                        <Select labelId="SelectEmpStatus" value={selectEmpStatus} label="User Status" onChange={(e)=>setSelectEmpStatus(e.target.value)}>
                                                                            <MenuItem value=""><em>None</em></MenuItem>
                                                                            <MenuItem value={1}>Active</MenuItem>
                                                                            <MenuItem value={0}>InActive</MenuItem>
                                                                        </Select>
                                                                </FormControl>
                                                            </div> 
                                                            <div className="col-sm-6" style={{marginTop:"20px"}}>
                                                                <FormControl size="small" className="W-100">
                                                                    <InputLabel id="SelectHospitalType">Hospital</InputLabel>
                                                                        <Select labelId="SelectHospitalType" value={selectHospitalType} label="Hospital" onChange={(e)=>setSelectHospitalType(e.target.value)}>
                                                                            <MenuItem value=""><em>None</em></MenuItem>
                                                                            <MenuItem value={1}>Prathima Relief Institute Of Medical Science</MenuItem>
                                                                        </Select>
                                                                </FormControl>
                                                            </div> 
                                                        </div>
                                                    </div>
                                                </div>
                                                <Divider style={{border:"1px solid dimgray",marginTop:"10px"}}/>
                                                <div className="col-sm-12 d-flex justify-content-end" style={{marginTop:"10px"}}>
                                                    <Button size="small" variant="contained" color="success" style={{marginRight:"10px"}} startIcon={<BiSolidSave />}>Save</Button>
                                                    <Button onClick={handleCloseModal} size="small" variant="contained" color="error" startIcon={<FaRegWindowClose />}>Close</Button>
                                                </div>
                                            </div>
                                        </Typography>
                                    </Box>
                                </Modal>
                            </div>
                        </div>
                    <Divider style={{border:"1px solid dimgray"}}/>

                        <div className="row" style={{marginTop:"10px"}}>
                            <div className="col-sm-3">
                                <FormControl size="small" className="W-100">
                                    <InputLabel id="SelectModuleType">Module</InputLabel>
                                    <Select labelId="SelectModuleType" value={selectModuleType} label="Module" onChange={(e) => setSelectModuleType(e.target.value)}>
                                        <MenuItem value=""><em>None</em></MenuItem>
                                        <MenuItem value={1}>Admin</MenuItem>
                                        <MenuItem value={2}>Manager</MenuItem>
                                        <MenuItem value={3}>Receiption</MenuItem>
                                        <MenuItem value={4}>Billing</MenuItem>
                                        <MenuItem value={5}>Central Lab</MenuItem>
                                        <MenuItem value={6}>MRD</MenuItem>
                                        <MenuItem value={7}>Central Pharmacy</MenuItem>
                                        <MenuItem value={8}>General Pharmacy</MenuItem>
                                        <MenuItem value={9}>Stores</MenuItem>
                                        <MenuItem value={10}>Discharge Summary</MenuItem>
                                        <MenuItem value={11}>Operation</MenuItem>
                                    </Select>
                                </FormControl>
                            </div>
                            <div className="col-sm-3">
                                <FormControl size="small" className="W-100">
                                    <InputLabel id="SelectDesignationType">Designation</InputLabel>
                                    <Select labelId="SelectDesignationType" value={selectDesignationType} label="Designation" onChange={(e) => setSelectDesignationType(e.target.value)}>
                                        <MenuItem value=""><em>None</em></MenuItem>
                                        <MenuItem value={1}>Auditor</MenuItem>
                                        <MenuItem value={2}>Lab Technician</MenuItem>
                                        <MenuItem value={3}>Managing Director</MenuItem>
                                        <MenuItem value={4}>Pharmacist</MenuItem>
                                    </Select>
                                </FormControl>
                            </div>
                            <div className="col-sm-3">
                                <FormControl size="small" className="W-100">
                                    <InputLabel id="SelectDepartmentType">Department</InputLabel>
                                    <Select labelId="SelectDepartmentType" value={selectDepartmentType} label="Department" onChange={(e) => setSelectDepartmentType(e.target.value)}>
                                        <MenuItem value=""><em>None</em></MenuItem>
                                        <MenuItem value={1}>General Medicine</MenuItem>
                                        <MenuItem value={2}>General Surgury</MenuItem>
                                    </Select>
                                </FormControl>
                            </div>
                            <div className="col-sm-3">
                                <FormControl className="W-100">
                                    <TextField label="Search" variant="outlined" size="small" />
                                </FormControl>
                            </div>
                        </div>

                        <div className="table-responsive" style={{marginTop:"10px"}}>
                            {error && (
                                <Typography color="error" sx={{ mb: 1 }}>{error}</Typography>
                            )}
                            <Box sx={{ width: '100%', height: 400 }}>
                                <DataGrid
                                    rows={users}
                                    columns={columns}
                                    rowCount={totalCount}
                                    loading={loading}
                                    paginationMode="server"
                                    paginationModel={{ page: page - 1, pageSize }}
                                    onPaginationModelChange={(model) => {
                                        setPage(model.page + 1);
                                        setPageSize(model.pageSize);
                                    }}
                                    pageSizeOptions={[5, 10, 25]}
                                    disableRowSelectionOnClick
                                    getRowId={(row) => row.id ?? row.userId ?? row.userName}
                                />
                            </Box>
                        </div>
                    </div>
                </div>

                
            </div>
        </>
    );
};

export default UserInformation;
