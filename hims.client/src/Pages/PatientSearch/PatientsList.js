import { Link } from "react-router-dom";
import { useState, useRef, useEffect } from "react";
import TextField from '@mui/material/TextField';
import FormControl from '@mui/material/FormControl';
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
import { FaRegWindowClose } from "react-icons/fa";
import { DataGrid } from '@mui/x-data-grid';
import IconButton from '@mui/material/IconButton';
import { GrEdit } from "react-icons/gr";
import Button from '@mui/material/Button';
import { Divider } from '@mui/material';
import { IoSearchOutline } from "react-icons/io5";
import { DemoContainer } from '@mui/x-date-pickers/internals/demo';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import axios from 'axios';
import dayjs from 'dayjs';
import CommonToast, { useCommonToast } from '../../Components/CommonToast';
import { FaBed } from "react-icons/fa";


const PatientsList = () => {


    const style = {
        position: 'absolute',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        width: 1300,
        height: '580px !important',
        bgcolor: 'background.paper',
        border: '1px solid #ddd',
        boxShadow: 24,
        p: 2,
    };


    const [open1, setOpen1] = useState(false);
    const handleOpen1 = () => {
        resetFilterSelections();
        setOpen1(true);
    };
    const handleClose1 = () => setOpen1(false);

    const [rows, setRows] = useState([]);
    const [columns, setColumns] = useState([]);
    const [loading, setLoading] = useState(false);
    const [progress, setProgress] = useState(0);
    const [recordLoadCount, setRecordLoadCount] = useState(null);
    const [activeType, setActiveType] = useState('Registration');

    const normalizeFilterDate = (value) => value ? dayjs(value).startOf('day') : null;
    const formatFilterDate = (value) => (normalizeFilterDate(value) ?? dayjs().startOf('day')).format('YYYY-MM-DDTHH:mm:ss');

    const today = dayjs().startOf('day');
    const [fromDate, setFromDate] = useState(today);
    const [toDate, setToDate] = useState(today);
    const [fromAge, setFromAge] = useState('');
    const [toAge, setToAge] = useState('');
    const [searchText, setSearchText] = useState('');
    const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 10 });
    const { toastState, showToast, handleToastClose } = useCommonToast();

    const [genderOptions, setGenderOptions] = useState([]);
    const [selectedGenders, setSelectedGenders] = useState([]);
    const [upiOptions, setUpiOptions] = useState([]);
    const [selectedUpis, setSelectedUpis] = useState([]);
    const [paymodeOptions, setPaymodeOptions] = useState([]);
    const [selectedPaymodes, setSelectedPaymodes] = useState([]);
    const [billTypeOptions, setBillTypeOptions] = useState([]);
    const [selectedBillTypes, setSelectedBillTypes] = useState([]);
    const [opTypeOptions, setOpTypeOptions] = useState([]);
    const [selectedOpTypes, setSelectedOpTypes] = useState([]);

    const [zonalOptions, setzonalOptions] = useState([]);
    const [selectedzonals, setSelectedzonals] = useState([]);

    const [wordNameOptions, setwordNameOptions] = useState([]);
    const [selectedwordName, setSelectedwordName] = useState([]);

    const [docNameOptions, setdocNameOptions] = useState([]);
    const [selecteddocName, setSelecteddocName] = useState([]);

    const [refDocNameOptions, setrefDocNameOptions] = useState([]);
    const [selectedrefDocName, setSelectedrefDocName] = useState([]);

    const [patcatOptions, setPatcatOptions] = useState([]);
    const [selectedPatcats, setSelectedPatcats] = useState([]);

    const [empCompOptions, setempCompOptions] = useState([]);
    const [selectedempComp, setSelectedempComp] = useState([]);

    const [deptOptions, setdeptOptions] = useState([]);
    const [selecteddept, setSelecteddept] = useState([]);

    const [regfilters, setRegfilters] = useState([]);

    const progressTimerRef = useRef(null);
    const loadingRef = useRef(false);
    const dataRequestIdRef = useRef(0);

    const resetFilterSelections = () => {
        setSelectedGenders([]);
        setSelectedUpis([]);
        setSelectedPaymodes([]);
        setSelectedBillTypes([]);
        setSelectedOpTypes([]);
        setSelectedwordName([]);
        setSelecteddocName([]);
        setSelectedrefDocName([]);
        setSelectedPatcats([]);
        setSelectedempComp([]);
        setSelecteddept([]);
        setFromAge('');
        setToAge('');
        setSelectedzonals(zonalOptions.length > 0 ? [toLowerString(zonalOptions[0]?.name)] : []);

    };

    useEffect(() => {
        return () => {
            if (progressTimerRef.current) clearInterval(progressTimerRef.current);
        };
    }, []);

    useEffect(() => {
        (async () => {
            try {
                const res = await axios.get('/api/MasterData/GenderList');
                setGenderOptions(Array.isArray(res.data) ? res.data : []);
            } catch (err) {
                console.error(err);
                setGenderOptions([]);
            }
        })();
    }, []);

    useEffect(() => {
        (async () => {
            try {
                const res = await axios.get('/api/MasterData/UPITypes');
                setUpiOptions(Array.isArray(res.data) ? res.data : []);
            } catch (err) {
                console.error(err);
                setUpiOptions([]);
            }
        })();
    }, []);

    useEffect(() => {
        (async () => {
            try {
                const res = await axios.get('/api/MasterData/Paymodes');
                setPaymodeOptions(Array.isArray(res.data) ? res.data : []);
            } catch (err) {
                console.error(err);
                setPaymodeOptions([]);
            }
        })();
    }, []);

    useEffect(() => {
        (async () => {
            try {
                const res = await axios.get('/api/MasterData/PatientCategory');
                setPatcatOptions(Array.isArray(res.data) ? res.data : []);
            } catch (err) {
                console.error(err);
                setPatcatOptions([]);
            }
        })();
    }, []);


    useEffect(() => {
        (async () => {
            try {
                const res = await axios.get('/api/MasterData/BillTypes');
                setBillTypeOptions(Array.isArray(res.data) ? res.data : []);
            } catch (err) {
                console.error(err);
                setBillTypeOptions([]);
            }
        })();
    }, []);

    useEffect(() => {
        (async () => {
            try {
                const res = await axios.get('/api/MasterData/OPTypes');
                setOpTypeOptions(Array.isArray(res.data) ? res.data : []);
            } catch (err) {
                console.error(err);
                setOpTypeOptions([]);
            }
        })();
    }, []);

    useEffect(() => {
        (async () => {
            try {
                const res = await axios.get('/api/MasterData/HospitalsList');
                const options = Array.isArray(res.data) ? res.data : [];
                setzonalOptions(options);
                // Auto-check the first option after "All" on initial load
                if (options.length > 0) {
                    setSelectedzonals([toLowerString(options[0]?.name)]);
                }
            } catch (err) {
                console.error(err);
                setzonalOptions([]);
            }
        })();
    }, []);
    useEffect(() => {
        (async () => {
            try {
                const res = await axios.get('/api/MasterData/WardNamesList');
                setwordNameOptions(Array.isArray(res.data) ? res.data : []);
            } catch (err) {
                console.error(err);
                setwordNameOptions([]);
            }
        })();
    }, []);

    useEffect(() => {
        (async () => {
            try {
                const res = await axios.get('/api/MasterData/ReferalDoctors');
                setrefDocNameOptions(Array.isArray(res.data) ? res.data : []);
            } catch (err) {
                console.error(err);
                setrefDocNameOptions([]);
            }
        })();
    }, []);

    useEffect(() => {
        (async () => {
            try {
                const res = await axios.get('/api/MasterData/DocNamesList');
                setdocNameOptions(Array.isArray(res.data) ? res.data : []);
            } catch (err) {
                console.error(err);
                setdocNameOptions([]);
            }
        })();
    }, []);

    useEffect(() => {
        (async () => {
            try {
                const res = await axios.get('/api/MasterData/Companylist');
                setempCompOptions(Array.isArray(res.data) ? res.data : []);
            } catch (err) {
                console.error(err);
                setempCompOptions([]);
            }
        })();
    }, []);

    useEffect(() => {
        (async () => {
            try {
                const res = await axios.get('/api/MasterData/DepartmentList');
                setdeptOptions(Array.isArray(res.data) ? res.data : []);
            } catch (err) {
                console.error(err);
                setdeptOptions([]);
            }
        })();
    }, []);



    const handleGenderToggle = (label) => (e) => {
        const checked = e.target.checked;
        if (label === 'All') {
            setSelectedGenders(checked ? ['All'] : []);
            setPaginationModel(p => ({ ...p, page: 0 }));
            return;
        }

        setSelectedGenders(prev => {
            const current = Array.isArray(prev) ? prev : [];
            const withoutAll = current.filter(x => x !== 'All');
            let next;
            if (checked) next = [...withoutAll, label];
            else next = withoutAll.filter(x => x !== label);
            return next;
        });
        setPaginationModel(p => ({ ...p, page: 0 }));
    };

    const handleUpiToggle = (label) => (e) => {
        const checked = e.target.checked;
        if (label === 'All') {
            setSelectedUpis(checked ? ['All'] : []);
            return;
        }

        setSelectedUpis(prev => {
            const current = Array.isArray(prev) ? prev : [];
            const withoutAll = current.filter(x => x !== 'All');
            let next;
            if (checked) next = [...withoutAll, label];
            else next = withoutAll.filter(x => x !== label);
            return next;
        });
    };

    const handlePaymodeToggle = (label) => (e) => {
        const checked = e.target.checked;
        if (label === 'All') {
            setSelectedPaymodes(checked ? ['All'] : []);
            return;
        }

        setSelectedPaymodes(prev => {
            const current = Array.isArray(prev) ? prev : [];
            const withoutAll = current.filter(x => x !== 'All');
            let next;
            if (checked) next = [...withoutAll, label];
            else next = withoutAll.filter(x => x !== label);
            return next;
        });
    };

    const handlePatcatToggle = (label) => (e) => {
        const checked = e.target.checked;
        if (label === 'All') {
            setSelectedPatcats(checked ? ['All'] : []);
            return;
        }

        setSelectedPatcats(prev => {
            const current = Array.isArray(prev) ? prev : [];
            const withoutAll = current.filter(x => x !== 'All');
            let next;
            if (checked) next = [...withoutAll, label];
            else next = withoutAll.filter(x => x !== label);
            return next;
        });
    };

    const handleBillTypeToggle = (label) => (e) => {
        const checked = e.target.checked;
        if (label === 'All') {
            setSelectedBillTypes(checked ? ['All'] : []);
            return;
        }

        setSelectedBillTypes(prev => {
            const current = Array.isArray(prev) ? prev : [];
            const withoutAll = current.filter(x => x !== 'All');
            let next;
            if (checked) next = [...withoutAll, label];
            else next = withoutAll.filter(x => x !== label);
            return next;
        });
    };

    const handleOpTypeToggle = (label) => (e) => {
        const checked = e.target.checked;
        if (label === 'All') {
            setSelectedOpTypes(checked ? ['All'] : []);
            return;
        }

        setSelectedOpTypes(prev => {
            const current = Array.isArray(prev) ? prev : [];
            const withoutAll = current.filter(x => x !== 'All');
            let next;
            if (checked) next = [...withoutAll, label];
            else next = withoutAll.filter(x => x !== label);
            return next;
        });
    };

    const handlezonalToggle = (label) => (e) => {
        const checked = e.target.checked;
        if (label === 'All') {
            setSelectedzonals(checked ? ['All'] : []);
            return;
        }

        setSelectedzonals(prev => {
            const current = Array.isArray(prev) ? prev : [];
            const withoutAll = current.filter(x => x !== 'All');
            let next;
            if (checked) next = [...withoutAll, label];
            else next = withoutAll.filter(x => x !== label);
            return next;
        });
    };

    const handlewordnameToggle = (label) => (e) => {
        const checked = e.target.checked;
        if (label === 'All') {
            setSelectedwordName(checked ? ['All'] : []);
            return;
        }

        setSelectedwordName(prev => {
            const current = Array.isArray(prev) ? prev : [];
            const withoutAll = current.filter(x => x !== 'All');
            let next;
            if (checked) next = [...withoutAll, label];
            else next = withoutAll.filter(x => x !== label);
            return next;
        });
    };
    const handledocnameToggle = (label) => (e) => {
        const checked = e.target.checked;
        if (label === 'All') {
            setSelecteddocName(checked ? ['All'] : []);
            return;
        }

        setSelecteddocName(prev => {
            const current = Array.isArray(prev) ? prev : [];
            const withoutAll = current.filter(x => x !== 'All');
            let next;
            if (checked) next = [...withoutAll, label];
            else next = withoutAll.filter(x => x !== label);
            return next;
        });
    };
    const handlerefDocnameToggle = (label) => (e) => {
        const checked = e.target.checked;
        if (label === 'All') {
            setSelectedrefDocName(checked ? ['All'] : []);
            return;
        }

        setSelectedrefDocName(prev => {
            const current = Array.isArray(prev) ? prev : [];
            const withoutAll = current.filter(x => x !== 'All');
            let next;
            if (checked) next = [...withoutAll, label];
            else next = withoutAll.filter(x => x !== label);
            return next;
        });
    };

    const handleempCompToggle = (label) => (e) => {
        const checked = e.target.checked;
        if (label === 'All') {
            setSelectedempComp(checked ? ['All'] : []);
            return;
        }

        setSelectedempComp(prev => {
            const current = Array.isArray(prev) ? prev : [];
            const withoutAll = current.filter(x => x !== 'All');
            let next;
            if (checked) next = [...withoutAll, label];
            else next = withoutAll.filter(x => x !== label);
            return next;
        });
    };

    const handledeptToggle = (label) => (e) => {
        const checked = e.target.checked;
        if (label === 'All') {
            setSelecteddept(checked ? ['All'] : []);
            return;
        }

        setSelecteddept(prev => {
            const current = Array.isArray(prev) ? prev : [];
            const withoutAll = current.filter(x => x !== 'All');
            let next;
            if (checked) next = [...withoutAll, label];
            else next = withoutAll.filter(x => x !== label);
            return next;
        });
    };

    // Default load: Registration checked + fetch data
    useEffect(() => {
        setColumns(registrationColumns);
        setFromDate(today);
        withProgress(async (onDownloadProgress, requestId) => {
            const res = await axios.get('/api/OPRegistration/RegisteredUsers', {
                onDownloadProgress,
            });
            const regfiltersRes = await axios.get('/api/MasterData/patientlistGridFiltersMapping', {
                params: {
                    GridType: 'Registration',
                },
                onDownloadProgress,
            });
            setRegfilters(Array.isArray(regfiltersRes.data) ? regfiltersRes.data : []);
            setRowsFromResponse(res, requestId);
        }).catch(err => { console.error(err); showToast(err, 'warning'); setRows([]); });
    }, []);

    const startProgress = () => {
        loadingRef.current = true;
        if (progressTimerRef.current) clearInterval(progressTimerRef.current);
        setProgress(5);
        // Smooth fallback progress while waiting for API (caps at 90%)
        progressTimerRef.current = setInterval(() => {
            if (!loadingRef.current) return;
            setProgress(prev => {
                if (prev >= 90) { return prev; }
                const step = prev < 30 ? 4 : prev < 60 ? 2 : 1;
                return Math.min(90, prev + step);
            });
        }, 1000);
    };

    const finishProgress = () => {
        loadingRef.current = false;
        if (progressTimerRef.current) {
            clearInterval(progressTimerRef.current);
            progressTimerRef.current = null;
        }
        setProgress(100);
        // reset back to 0 shortly after, so next load starts cleanly
        window.setTimeout(() => setProgress(0), 400);
    };

    const setRowsFromResponse = (response, requestId) => {
        if (requestId !== undefined && requestId !== dataRequestIdRef.current) {
            return;
        }

        const responseRows = Array.isArray(response?.data) ? response.data : [];
        const headerCount = Number(response?.headers?.['x-record-count']);
        setRecordLoadCount(Number.isFinite(headerCount) ? headerCount : responseRows.length);
        setRows(responseRows);
    };

    const withProgress = async (requestFn) => {
        const requestId = dataRequestIdRef.current + 1;
        dataRequestIdRef.current = requestId;
        setLoading(true);
        setRecordLoadCount(null);
        startProgress();
        try {
            return await requestFn((evt) => {
                if (requestId !== dataRequestIdRef.current) {
                    return;
                }

                // If server sends content-length, Axios can compute total.
                if (evt && typeof evt.loaded === 'number' && typeof evt.total === 'number' && evt.total > 0) {
                    const pct = Math.round((evt.loaded / evt.total) * 100);
                    // Keep within 5..99 while downloading; 100 reserved for finishProgress()
                    setProgress(p => Math.max(p, Math.min(99, pct)));
                }
            }, requestId);
        } finally {
            if (requestId === dataRequestIdRef.current) {
                setLoading(false);
                finishProgress();
            }
        }
    };

    // Helper function to check if a filter should be visible based on regfilters
    const isFilterVisible = (filterKey) => {

        if (filterKey == 'zonal') {
            if (!regfilters || regfilters.length === 0) return "disabled";
            const filter = regfilters.find(f => String(f?.filterName ?? '').toLowerCase() === String(filterKey ?? '').toLowerCase());
            return filter?.filterValue === "disabled";
        }
        else {
            if (!regfilters || regfilters.length === 0) return false;
            const filter = regfilters.find(f => String(f?.filterName ?? '').toLowerCase() === String(filterKey ?? '').toLowerCase());
            return filter?.filterValue === false;
        }
    };

    const toLowerString = (value) => String(value ?? '').toLowerCase();

    const getPatientRowId = (row) => {
        return row?.id
            ?? row?.umrNo
            ?? row?.ipNo
            ?? row?.opNo
            ?? row?.billNo
            ?? `${row?.name ?? row?.patientName ?? row?.inpatientName ?? row?.outpatientName ?? 'row'}-${row?.bedNo ?? row?.phoneNo ?? row?.phoneno ?? ''}`;
    };


    var sNoCol = {
        field: 'id', headerName: 'S.No', width: 70,
        renderCell: ({ api, id }) => {
            const idx = api.getRowIndexRelativeToVisibleRows(id);
            return typeof idx === 'number' && idx >= 0 ? idx + 1 : '';
        },
    };

    const registrationColumns = [
        sNoCol,
        { field: 'umrNo', headerName: 'UMR No', width: 110 },
        { field: 'patientName', headerName: 'Patient Name', flex: 1, minWidth: 150 },
        { field: 'age', headerName: 'Age', width: 65 },
        { field: 'sex', headerName: 'Gender', width: 90 },
        {
            field: 'registrationDate', headerName: 'Reg. Date', width: 110,
            renderCell: ({ value }) => value ? new Date(value).toLocaleDateString('en-GB') : '-'
        },
        { field: 'phoneNo', headerName: 'Phone No', width: 120 },
        { field: 'referalName', headerName: 'Referral', width: 130 },
        { field: 'regFee', headerName: 'Reg. Fee', width: 90 },
        { field: 'payMode', headerName: 'Pay Mode', width: 100 },
        { field: 'area', headerName: 'Area', flex: 1, minWidth: 110 },
        { field: 'bloodGroup', headerName: 'Blood Group', width: 100 },
        { field: 'userName', headerName: 'User Name', width: 100 },
        { field: 'transTime', headerName: 'Time', flex: 1, minWidth: 90 },


    ];

    const inPatientsColumns = [
        sNoCol,
        { field: 'ipNo', headerName: 'I.P. No', width: 110 },
        { field: 'inpatientName', headerName: 'Inpatient Name', flex: 1, minWidth: 150 },
        { field: 'age', headerName: 'Age', width: 65 },
        { field: 'sex', headerName: 'Gender', width: 90 },
        {
            field: 'admissionDate', headerName: 'Adm. Date', width: 110,
            renderCell: ({ value }) => value ? new Date(value).toLocaleDateString('en-GB') : '-'
        },
        { field: 'phoneNo', headerName: 'Phone No', width: 120 },
        { field: 'department', headerName: 'Dept.', width: 90 },
        { field: 'wardName', headerName: 'Ward Name - Bed No.', width: 120 },
        { field: 'consultDoctor', headerName: 'Consultant Doctor', width: 130 },
        { field: 'patCat', headerName: 'Pat. Cat.', width: 90 },
        { field: 'umrNo', headerName: 'UMR No', width: 100 },
        { field: 'company', headerName: 'Company', flex: 1, minWidth: 110 },
        { field: 'discharged', headerName: 'Dis.Y/N', width: 100 },
        { field: 'status', headerName: 'Status', width: 100 },
        { field: 'userName', headerName: 'User Name', width: 100 },
        { field: 'transTime', headerName: 'Time', flex: 1, minWidth: 90 },

    ];

    const outPatientsColumns = [
        sNoCol,

        { field: 'opNo', headerName: 'O.P. No', width: 110 },
        { field: 'outpatientName', headerName: 'Patient Name', flex: 1, minWidth: 150 },
        { field: 'age', headerName: 'Age', width: 65 },
        { field: 'sex', headerName: 'Gender', width: 90 },
        {
            field: 'visitDate', headerName: 'Visit Date', width: 110,
            renderCell: ({ value }) => value ? new Date(value).toLocaleDateString('en-GB') : '-'
        },
        { field: 'phoneNo', headerName: 'Phone No', width: 120 },
        { field: 'consultDoctor', headerName: 'Consultant Doctor', width: 130 },
        { field: 'company', headerName: 'Company', flex: 1, minWidth: 110 },
        { field: 'shift', headerName: 'Shift', width: 90 },
        { field: 'token', headerName: 'Token', flex: 1, minWidth: 90 },
        { field: 'umrNo', headerName: 'UMR No', width: 100 },
        { field: 'cash', headerName: 'Cash', width: 120 },
        { field: 'card', headerName: 'Card', width: 120 },
        { field: 'consultfee', headerName: 'Conslt.Fee', width: 120 },
        { field: 'status', headerName: 'Status', width: 100 },
        { field: 'optype', headerName: 'OP Type', width: 90 },
        { field: 'userName', headerName: 'User Name', width: 100 },
        { field: 'transTime', headerName: 'Time', flex: 1, minWidth: 90 },
    ];

    const OnBedPatientscolumns = [
        sNoCol,
        {
            field: 'bedNo', headerName: 'Bed No', width: 90, textAlign: 'center',
            renderCell: ({ value }) => (
                <div style={{ textAlign: 'center', lineHeight: 1.4 }}>
                    <FaBed style={{ fontSize: '22px', color: 'red' }} />
                    <div style={{ fontSize: '12px' }}>{value ?? '-'}</div>
                </div>
            ),
        },
        { field: 'name', headerName: 'Patient Name', flex: 1, minWidth: 150 },
        { field: 'age', headerName: 'Age', width: 65 },
        { field: 'gender', headerName: 'Gender', width: 90 },
        {
            field: 'dob', headerName: 'DOB', width: 110,
            renderCell: ({ value }) => value ? new Date(value).toLocaleDateString('en-GB') : '-'
        },
        { field: 'ipNo', headerName: 'IP No', flex: 1, minWidth: 150 },
        { field: 'umrNo', headerName: 'UMR No', width: 100 },
        {
            field: 'doa', headerName: 'Admission Date', width: 110,
            renderCell: ({ value }) => value ? new Date(value).toLocaleDateString('en-GB') : '-'
        },
        { field: 'doatime', headerName: 'Time', flex: 1, minWidth: 90 },
        { field: 'ipdays', headerName: 'Hosp. Days', flex: 1, minWidth: 90 },
        { field: 'ipfgName', headerName: 'Attender', width: 90 },
        { field: 'phoneno', headerName: 'Phone No', width: 120 },
        { field: 'docName', headerName: 'Consultant Doctor', width: 130 },
        { field: 'department', headerName: 'Department', flex: 1, minWidth: 110 },
        { field: 'floorNo', headerName: 'Floor', flex: 1, minWidth: 90 },
        { field: 'wardName', headerName: 'Ward', width: 120 },
    ];



    const formatDate = (val) => {
        if (!val) return '';
        return new Date(val).toLocaleDateString('en-GB');
    };

    const wrapAtWord = (text, maxChars = 20) => {
        if (text === undefined || text === null || text === '') return '';
        // Insert zero-width space every maxChars to force CSS wrap
        return String(text).replace(new RegExp(`(.{${maxChars}})`, 'g'), '$1\u200B');
    };


    const PackagePatientscolumns = [
        {
            field: 'id', headerName: 'S.No', width: 60,
            renderCell: (params) => (
                <div style={{ fontSize: '11px', lineHeight: 1.4, padding: '8px 0', textAlign: 'center' }}>
                    {params.api.getRowIndexRelativeToVisibleRows(params.id) + 1}
                </div>
            ),
        },
        {
            field: 'bedNo', headerName: 'Bed No', width: 90, textAlign: 'center',
            renderCell: ({ value }) => (
                <div style={{ textAlign: 'center', lineHeight: 1.4 }}>
                    <FaBed style={{ fontSize: '22px', color: 'red' }} />
                    <div style={{ fontSize: '12px' }}>{value ?? '-'}</div>
                </div>
            ),
        },
        {
            field: 'name', headerName: 'Patient Details', flex: 1, minWidth: 160, textAlign: 'center',
            renderCell: ({ row }) => (
                <div style={{ lineHeight: 1.4, padding: '4px 0' }}>
                    <div style={{ fontSize: '11px' }}><strong>{row.preFix} {row.name}</strong></div>
                    <div style={{ fontSize: '11px', color: '#555' }}>
                        {row.age ?? '-'} Years | {row.gender} | DOB: {formatDate(row.dob)}
                    </div>
                </div>
            ),
        },
        {
            field: 'ipNo', headerName: 'Admission Details', flex: 1, minWidth: 240, textAlign: 'center',
            renderCell: ({ row }) => (
                <div style={{ lineHeight: 1.4, padding: '4px 0' }}>
                    <div style={{ fontSize: '11px' }}>
                        IP No: <span style={{ color: '#cc0000', fontWeight: 600 }}>{row.ipNo}</span>
                        {' | '}UMR: {row.umrNo}
                    </div>
                    <div style={{ fontSize: '11px', color: '#555' }}>
                        DOA: {formatDate(row.doa)} {row.doatime ?? ''} | Hosp. Days:<span style={{ color: 'red', fontWeight: 600 }}> {row.ipdays ?? 0}</span>
                    </div>
                </div>
            ),
        },
        {
            field: 'ipfgName', headerName: 'Attender', width: 160, textAlign: 'center',
            renderCell: ({ row }) =>
                <div style={{ lineHeight: 1.4, padding: '4px 0' }}>
                    <div style={{ fontSize: '11px' }}>{row.ipfgName ?? '-'}</div>
                    <div style={{ fontSize: '11px', color: '#555' }}>Phone No : {row.phoneno} </div>
                </div>
            ,
        },
        {
            field: 'docName', headerName: 'Doctor', width: 200, textAlign: 'center',
            renderCell: ({ row }) => (
                <div style={{ lineHeight: 1.4, padding: '4px 0' }}>
                    <div style={{ fontSize: '11px' }}><strong>{row.docName ?? '-'}</strong></div>
                    <div style={{ fontSize: '11px', color: '#555' }}>{row.department ?? '-'}</div>
                </div>
            ),
        },
        {
            field: 'floorNo', headerName: 'Floor', width: 90, textAlign: 'center',
            renderCell: ({ value }) => <div style={{ fontSize: '11px', lineHeight: 1.4, padding: '4px 0' }}>{value ?? '-'}</div>,
        },
        {
            field: 'wardName', headerName: 'Ward', width: 140, textAlign: 'center',
            renderCell: ({ value }) => <div style={{ fontSize: '11px', whiteSpace: 'normal', lineHeight: 1.4, padding: '4px 0' }}>{wrapAtWord(value ?? '-')}</div>,
        },
        {
            field: 'pkgName', headerName: 'Package Details', flex: 1, minWidth: 160, height: 85, textAlign: 'center',
            renderCell: ({ row }) => (
                <div style={{ lineHeight: 1.4, padding: '4px 0' }}>
                    <div style={{ fontSize: '11px' }}><strong>{row.pkgName}</strong></div>
                    <div style={{ fontSize: '11px', color: '#555' }}>
                        P.Code: {row.pkgCode ?? '-'} | P.Cat | {row.pkgCat} <br />
                        P.Service code: {row.pkgSCode ?? '-'}<br />
                        P.Amount: {row.pkgAmount ?? '-'}<br />
                        From Date: {formatDate(row.pkgFDt)} | To Date: {formatDate(row.pkgTDt)}
                    </div>
                </div>
            ),
        },
        {
            field: 'pkgHAmount', headerName: 'Hospital Amount', width: 90, textAlign: 'center',
            renderCell: ({ value }) => <div style={{ fontSize: '11px', whiteSpace: 'normal', lineHeight: 1.4, padding: '4px 0' }}>{wrapAtWord(value ?? '-')}</div>,
        },
        {
            field: 'pkgLAmount', headerName: 'Lab Amount', width: 90, textAlign: 'center',
            renderCell: ({ value }) => <div style={{ fontSize: '11px', whiteSpace: 'normal', lineHeight: 1.4, padding: '4px 0' }}>{wrapAtWord(value ?? '-')}</div>,
        },

        {
            field: 'pkgPhAmount', headerName: 'Pharmacy Amount', width: 90, textAlign: 'center',
            renderCell: ({ value }) => <div style={{ fontSize: '11px', whiteSpace: 'normal', lineHeight: 1.4, padding: '4px 0' }}>{wrapAtWord(value ?? '-')}</div>,
        },
    ];




    const DischargeBillColumns = [
        sNoCol,
        { field: 'billNo', headerName: 'Bill No.', flex: 1, minWidth: 150 },
        {
            field: 'billDate', headerName: 'Bill Date', width: 110,
            renderCell: ({ value }) => value ? new Date(value).toLocaleDateString('en-GB') : '-'
        },
        { field: 'ipNo', headerName: 'Pat.No', flex: 1, minWidth: 150 },
        { field: 'pname', headerName: 'Patient Name', flex: 1, minWidth: 150 },
        { field: 'umrNo', headerName: 'UMR No', width: 100 },

        { field: 'company', headerName: 'Company', flex: 1, minWidth: 90 },
        { field: 'patCat', headerName: 'Pat.Cat.', flex: 1, minWidth: 90 },
        { field: 'hDays', headerName: 'Hosp.Days', width: 90 },
        { field: 'advAmount', headerName: 'Adv.Amt.', width: 120 },
        { field: 'phAmount', headerName: 'Pharma.Amt.', width: 130 },
        { field: 'labAmount', headerName: 'Lab.Amt.', flex: 1, minWidth: 110 },
        { field: 'balanceAmount', headerName: 'Bal.Amt.', flex: 1, minWidth: 90 },
        { field: 'totalAmount', headerName: 'Tot. Amt', flex: 1, minWidth: 90 },
        { field: 'finalDBlling', headerName: 'Final Billing', flex: 1, width: 60 },
    ];

    // Reusable date validation — returns true if valid, shows toast and clears rows if not
    const validateDates = () => {
        if (fromDate === null) {
            showToast('Please Select Start date', 'warning');
            setRows([]);
            return false;
        }
        if (toDate === null) {
            showToast('Please Select End date', 'warning');
            setRows([]);
            return false;
        }
        return true;
    };

    const validateAgeRange = () => {
        const parsedFromAge = fromAge === '' ? null : Number(fromAge);
        const parsedToAge = toAge === '' ? null : Number(toAge);

        if ((parsedFromAge !== null && parsedFromAge < 0) || (parsedToAge !== null && parsedToAge < 0)) {
            showToast('Please enter a valid age', 'warning');
            setRows([]);
            return false;
        }

        if (parsedFromAge !== null && parsedToAge !== null && parsedFromAge > parsedToAge) {
            showToast('From age should be less than or equal to To age', 'warning');
            setRows([]);
            return false;
        }

        return true;
    };

    const selectedListParam = (values) => {
        const selected = (Array.isArray(values) ? values : [])
            .filter(value => value && value !== 'All');

        return selected.length > 0 ? selected.join(',') : undefined;
    };

    const getSelectedFilterParams = (type = activeType) => {
        const params = {
            genderlist: selectedListParam(selectedGenders),
            optypelist: selectedListParam(selectedOpTypes),
            billtypelist: selectedListParam(selectedBillTypes),
            paymodelist: selectedListParam(selectedPaymodes),
            doclist: selectedListParam(selecteddocName),
            refdoclist: selectedListParam(selectedrefDocName),
            empComplist: selectedListParam(selectedempComp),
            wordlist: selectedListParam(selectedwordName),
            patcatlist: selectedListParam(selectedPatcats),
            deptlist: selectedListParam(selecteddept),
            fromAge: fromAge === '' ? undefined : fromAge,
            toAge: toAge === '' ? undefined : toAge,

        };

        if (type === 'Registration') {
            return Object.fromEntries(Object.entries({
                genderlist: params.genderlist,
                paymodelist: params.paymodelist,
                empComplist: params.empComplist,
                fromAge: params.fromAge,
                toAge: params.toAge,
            }).filter(([, value]) => value !== undefined));
        }

        if (type === 'OutPatients') {
            params.upioptionlist = selectedListParam(selectedUpis);
        }

        return Object.fromEntries(Object.entries(params).filter(([, value]) => value !== undefined));
    };

    // Single handler for all type checkboxes   only one active at a time
    const handleTypeChange = (type) => (e) => {
        const checked = e.target.checked;
        if (!checked) {
            setActiveType('');
            setRows([]);
            setColumns([]);
            return;
        }
        // uncheck previous, set new type
        setActiveType(type);
        setRows([]);
        setColumns([]);
        if (type === 'Registration') {
            setColumns(registrationColumns);
            setFromDate(today);
            withProgress(async (onDownloadProgress, requestId) => {
                const res = await axios.get('/api/OPRegistration/RegisteredUsers', {
                    onDownloadProgress,
                });
                const regfiltersRes = await axios.get('/api/MasterData/patientlistGridFiltersMapping', {
                    params: {
                        GridType: type,
                    },
                    onDownloadProgress,
                });
                setRegfilters(Array.isArray(regfiltersRes.data) ? regfiltersRes.data : []);
                setRowsFromResponse(res, requestId);
            }).catch(err => { console.error(err); showToast(err, 'warning'); setRows([]); });
        }
        else if (type === 'InPatients') {
            setColumns(inPatientsColumns);
            if (!validateDates()) return;
            {
                withProgress(async (onDownloadProgress, requestId) => {
                    const res = await axios.get('/api/IPRegistration/InPatientsList', {
                        params: {
                            startDate: formatFilterDate(fromDate),
                            endDate: formatFilterDate(toDate),
                            ...getSelectedFilterParams(type),

                        },
                        onDownloadProgress,
                    });
                    const regfiltersRes = await axios.get('/api/MasterData/patientlistGridFiltersMapping', {
                        params: {
                            GridType: type,
                        },
                        onDownloadProgress,
                    });
                    setRegfilters(Array.isArray(regfiltersRes.data) ? regfiltersRes.data : []);
                    setRowsFromResponse(res, requestId);
                }).catch(err => { console.error(err); showToast(err, 'warning'); setRows([]); });
            }
        }
        else if (type === 'OutPatients') {
            setColumns(outPatientsColumns);
            if (!validateDates()) return;
            {
                withProgress(async (onDownloadProgress, requestId) => {
                    const res = await axios.get('/api/OPRegistration/OutPatientsList', {
                        params: {
                            startDate: formatFilterDate(fromDate),
                            endDate: formatFilterDate(toDate),
                            ...getSelectedFilterParams(type),
                        },
                        onDownloadProgress,
                    });
                    const regfiltersRes = await axios.get('/api/MasterData/patientlistGridFiltersMapping', {
                        params: {
                            GridType: type,
                        },
                        onDownloadProgress,
                    });
                    setRegfilters(Array.isArray(regfiltersRes.data) ? regfiltersRes.data : []);
                    setRowsFromResponse(res, requestId);
                }).catch(error => {
                    showToast(error.response?.data?.message, 'error');
                    setRows([]);
                });
            }

        }
        else if (type === 'OnBedPatients') {
            setColumns(OnBedPatientscolumns);
            if (!validateDates()) return;
            {
                withProgress(async (onDownloadProgress, requestId) => {
                    const res = await axios.get('/api/OnBedPatients/OnBedPatientsList', {
                        params: {
                            startDate: formatFilterDate(fromDate),
                            endDate: formatFilterDate(toDate),
                            ...getSelectedFilterParams(type),
                        },
                        onDownloadProgress,
                    });
                    const regfiltersRes = await axios.get('/api/MasterData/patientlistGridFiltersMapping', {
                        params: {
                            GridType: type,
                        },
                        onDownloadProgress,
                    });
                    setRegfilters(Array.isArray(regfiltersRes.data) ? regfiltersRes.data : []);
                    setRowsFromResponse(res, requestId);
                }).catch(err => { console.error(err); showToast(err, 'warning'); setRows([]); });
            }
        }
        else if (type === 'PackagePatients') {
            setColumns(PackagePatientscolumns);
            if (!validateDates()) return;
            {
                withProgress(async (onDownloadProgress, requestId) => {
                    const res = await axios.get('/api/PackagePatient/PackagePatientsList', {
                        params: {
                            startDate: formatFilterDate(fromDate),
                            endDate: formatFilterDate(toDate),
                            ...getSelectedFilterParams(type),
                        },
                        onDownloadProgress,
                    });
                    const regfiltersRes = await axios.get('/api/MasterData/patientlistGridFiltersMapping', {
                        params: {
                            GridType: type,
                        },
                        onDownloadProgress,
                    });
                    setRegfilters(Array.isArray(regfiltersRes.data) ? regfiltersRes.data : []);
                    setRowsFromResponse(res, requestId);
                }).catch(err => { console.error(err); showToast(err, 'warning'); setRows([]); });
            }
        }
        else if (type === 'DischargeBill') {
            setColumns(DischargeBillColumns);
            if (!validateDates()) return;
            {
                withProgress(async (onDownloadProgress, requestId) => {
                    const res = await axios.get('/api/DischargeBilling/DischargeBillings', {
                        params: {
                            startDate: formatFilterDate(fromDate),
                            endDate: formatFilterDate(toDate),
                            ...getSelectedFilterParams(type),

                        },
                        onDownloadProgress,
                    });
                    const regfiltersRes = await axios.get('/api/MasterData/patientlistGridFiltersMapping', {
                        params: {
                            GridType: type,
                        },
                        onDownloadProgress,
                    });
                    setRegfilters(Array.isArray(regfiltersRes.data) ? regfiltersRes.data : []);
                    setRowsFromResponse(res, requestId);
                }).catch(err => { console.error(err); showToast(err, 'warning'); setRows([]); });
            }
        }
    };

    //Search click
    const handleSearch = async () => {


        if (!activeType) {
            handleClose1();
            return;
        }
        handleClose1();
        if (activeType === 'Registration') {
            setColumns(registrationColumns);
            if (!validateDates()) return;
            if (!validateAgeRange()) return;
            try {
                await withProgress(async (onDownloadProgress, requestId) => {
                    const res = await axios.get('/api/OPRegistration/FilteredRegisteredUsers', {
                        params: {
                            startDate: formatFilterDate(fromDate),
                            endDate: formatFilterDate(toDate),
                            ...getSelectedFilterParams(activeType),

                        },
                        onDownloadProgress,
                    });
                    const regfiltersRes = await axios.get('/api/MasterData/patientlistGridFiltersMapping', {
                        params: {
                            GridType: activeType,
                        },
                        onDownloadProgress,
                    });
                    setRegfilters(Array.isArray(regfiltersRes.data) ? regfiltersRes.data : []);
                    setRowsFromResponse(res, requestId);
                });
            } catch (err) {
                showToast(err, 'warning');
                setRows([]);
            }
        }
        if (activeType === 'OutPatients') {
            setColumns(outPatientsColumns);
            if (!validateDates()) return;
            if (!validateAgeRange()) return;
            {
                try {
                    await withProgress(async (onDownloadProgress, requestId) => {
                        const res = await axios.get('/api/OPRegistration/FilteredOutPatientsList', {
                            params: {
                                startDate: formatFilterDate(fromDate),
                                endDate: formatFilterDate(toDate),
                                ...getSelectedFilterParams(activeType),
                            },
                            onDownloadProgress,
                        });
                        const regfiltersRes = await axios.get('/api/MasterData/patientlistGridFiltersMapping', {
                            params: {
                                GridType: activeType,
                            },
                            onDownloadProgress,
                        });
                        setRegfilters(Array.isArray(regfiltersRes.data) ? regfiltersRes.data : []);
                        setRowsFromResponse(res, requestId);
                    });
                } catch (error) {
                    showToast(error.response?.data?.message, 'error');
                    setRows([]);
                }
            }
        }
        if (activeType === 'InPatients') {
            setColumns(inPatientsColumns);
            if (!validateDates()) return;
            if (!validateAgeRange()) return;
            {
                try {
                    await withProgress(async (onDownloadProgress, requestId) => {
                        const res = await axios.get('/api/IPRegistration/FilteredInPatientsList', {
                            params: {
                                startDate: formatFilterDate(fromDate),
                                endDate: formatFilterDate(toDate),
                                ...getSelectedFilterParams(activeType),
                            },
                            onDownloadProgress,
                        });
                        const regfiltersRes = await axios.get('/api/MasterData/patientlistGridFiltersMapping', {
                            params: {
                                GridType: activeType,
                            },
                            onDownloadProgress,
                        });
                        setRegfilters(Array.isArray(regfiltersRes.data) ? regfiltersRes.data : []);
                        setRowsFromResponse(res, requestId);
                    });
                } catch (err) {
                    showToast(err, 'warning');
                    setRows([]);
                }
            }
        }
        if (activeType === 'OnBedPatients') {
            setColumns(OnBedPatientscolumns);
            if (!validateDates()) return;
            if (!validateAgeRange()) return;
            {
                try {
                    await withProgress(async (onDownloadProgress, requestId) => {
                        const res = await axios.get('/api/OnBedPatients/FilteredOnBedPatientsList', {
                            params: {
                                startDate: formatFilterDate(fromDate),
                                endDate: formatFilterDate(toDate),
                                ...getSelectedFilterParams(activeType),

                            },
                            onDownloadProgress,
                        });
                        const regfiltersRes = await axios.get('/api/MasterData/patientlistGridFiltersMapping', {
                            params: {
                                GridType: activeType,
                            },
                            onDownloadProgress,
                        });
                        setRegfilters(Array.isArray(regfiltersRes.data) ? regfiltersRes.data : []);
                        setRowsFromResponse(res, requestId);
                    });
                } catch (err) {
                    showToast(err, 'warning');
                    setRows([]);
                }
            }
        }
        if (activeType === 'PackagePatients') {
            setColumns(PackagePatientscolumns);
            if (!validateDates()) return;
            if (!validateAgeRange()) return;
            {
                try {
                    await withProgress(async (onDownloadProgress, requestId) => {
                        const res = await axios.get('/api/PackagePatient/FilteredPackagePatientsList', {
                            params: {
                                startDate: formatFilterDate(fromDate),
                                endDate: formatFilterDate(toDate),
                                ...getSelectedFilterParams(activeType),

                            },
                            onDownloadProgress,
                        });
                        const regfiltersRes = await axios.get('/api/MasterData/patientlistGridFiltersMapping', {
                            params: {
                                GridType: activeType,
                            },
                            onDownloadProgress,
                        });
                        setRegfilters(Array.isArray(regfiltersRes.data) ? regfiltersRes.data : []);
                        setRowsFromResponse(res, requestId);
                    });
                } catch (err) {
                    showToast(err, 'warning');
                    setRows([]);
                }
            }
        }
        if (activeType === 'DischargeBill') {
            setColumns(DischargeBillColumns);
            if (!validateDates()) return;
            if (!validateAgeRange()) return;
            {
                try {
                    await withProgress(async (onDownloadProgress, requestId) => {
                        const res = await axios.get('/api/DischargeBilling/FilteredDischargeBillings', {
                            params: {
                                startDate: formatFilterDate(fromDate),
                                endDate: formatFilterDate(toDate),
                                ...getSelectedFilterParams(activeType),
                            },
                            onDownloadProgress,
                        });
                        const regfiltersRes = await axios.get('/api/MasterData/patientlistGridFiltersMapping', {
                            params: {
                                GridType: activeType,
                            },
                            onDownloadProgress,
                        });
                        setRegfilters(Array.isArray(regfiltersRes.data) ? regfiltersRes.data : []);
                        setRowsFromResponse(res, requestId);
                    });
                } catch (err) {
                    showToast(err, 'warning');
                    setRows([]);
                }
            }
        }


    };




    const filteredRows = searchText.trim()
        ? rows.filter(r => {
            const s = toLowerString(searchText);
            if (activeType === 'Registration') {
                return toLowerString(r.umrNo) === s
                    || toLowerString(r.patientName).includes(s)
                    || toLowerString(r.phoneNo).includes(s);
            }
            else if (activeType === 'InPatients') {
                return toLowerString(r.umrNo) === s
                    || toLowerString(r.inpatientName).includes(s)
                    || toLowerString(r.phoneNo).includes(s)
                    || toLowerString(r.ipNo).includes(s)
                    || toLowerString(r.company).includes(s);
            }
            else if (activeType === 'OutPatients') {
                return toLowerString(r.umrNo) === s
                    || toLowerString(r.opNo) === s
                    || toLowerString(r.outpatientName).includes(s)
                    || toLowerString(r.phoneNo).includes(s)
                    || toLowerString(r.consultDoctor).includes(s)
                    || toLowerString(r.company).includes(s);
            }
            else if (activeType === 'OnBedPatients') {
                return toLowerString(r.umrNo) === s
                    || toLowerString(r.gender) === s
                    || toLowerString(r.phoneno).includes(s)
                    || toLowerString(r.name).includes(s)
                    || toLowerString(r.docName).includes(s)
                    || toLowerString(r.ipNo) === s
                    || toLowerString(r.floorNo).includes(s)
                    || toLowerString(r.wardName).includes(s)
                    || toLowerString(r.ipfgName).includes(s);
            }
            else if (activeType === 'PackagePatients') {
                return toLowerString(r.umrNo) === s
                    || toLowerString(r.gender) === s
                    || toLowerString(r.phoneno).includes(s)
                    || toLowerString(r.name).includes(s)
                    || toLowerString(r.docName).includes(s)
                    || toLowerString(r.ipNo) === s
                    || toLowerString(r.pkgCode) === s
                    || toLowerString(r.pkgCat) === s
                    || toLowerString(r.floorNo).includes(s)
                    || toLowerString(r.wardName).includes(s)
                    || toLowerString(r.pkgName).includes(s)
                    || toLowerString(r.ipfgName).includes(s);
            }
            else if (activeType === 'DischargeBill') {
                return toLowerString(r.billNo) === s
                    || toLowerString(r.pname).includes(s)
                    || toLowerString(r.ipNo) === s
                    || toLowerString(r.company).includes(s);
            }
            return false;  // no match — exclude row
        })
        : rows;

    // Show toast when search returns no results
    useEffect(() => {
        if (searchText.trim() && filteredRows.length === 0 && rows.length > 0) {
            showToast(`There is no Records found on this : "${searchText}"`, 'warning');
        }
    }, [filteredRows.length, searchText]);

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


    return (
        <>
            <CommonToast toastState={toastState} onClose={handleToastClose} />
            <CommonToast
                toastState={{
                    open: loading,
                    severity: 'info',
                    message: recordLoadCount === null
                        ? `Getting records... ${progress}%`
                        : `Getting records... ${progress}% (${recordLoadCount} records)`,
                    progress,
                }}
                onClose={() => { }}
            />
            <div className="right-content">

                <div className="col-sm-12">
                    <div className="card shadow border-0" ref={elementRef} style={{ background: '#fff', padding: '10px' }}>
                        <div className="row">
                            <div className="col-sm-3">
                                <h3 className="hd" style={{ marginTop: "10px", marginBottom: "10px", width: "100% !important" }}>Patients List</h3>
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

                        <div className="row align-items-center" style={{ marginTop: '10px', marginBottom: '5px' }}>
                            <div className="col-sm-9">
                                <FormGroup row style={{ marginLeft: '20px' }}>
                                    <FormControlLabel control={<Checkbox checked={activeType === 'Registration'} onChange={handleTypeChange('Registration')} />} label="Registration" />
                                    <FormControlLabel control={<Checkbox checked={activeType === 'OutPatients'} onChange={handleTypeChange('OutPatients')} />} label="OutPatients" />
                                    <FormControlLabel control={<Checkbox checked={activeType === 'InPatients'} onChange={handleTypeChange('InPatients')} />} label="InPatients" />
                                    <FormControlLabel control={<Checkbox checked={activeType === 'OnBedPatients'} onChange={handleTypeChange('OnBedPatients')} />} label="OnBed Patients" />
                                    <FormControlLabel control={<Checkbox checked={activeType === 'PackagePatients'} onChange={handleTypeChange('PackagePatients')} />} label="Package Patients" />
                                    <FormControlLabel control={<Checkbox checked={activeType === 'DischargeBill'} onChange={handleTypeChange('DischargeBill')} />} label="Discharge Bills" />
                                </FormGroup>
                            </div>
                            <div className="col-sm-2">
                                <FormControl className="W-100">
                                    <TextField variant="outlined" placeholder="Search" size="small"
                                        value={searchText}
                                        onChange={e => { setSearchText(e.target.value); setPaginationModel(p => ({ ...p, page: 0 })); }} />
                                </FormControl>
                            </div>
                            <div className="col-sm-1 d-flex justify-content-end">
                                <Button onClick={handleOpen1} size="small" variant="outlined" color="primary">Filters</Button>
                                <Modal
                                    open={open1}
                                    onClose={handleClose1}
                                    aria-labelledby="modal-modal-title1"
                                    aria-describedby="modal-modal-description1"
                                >
                                    <Box sx={style} className="ModelBoxx" style={{ padding: "15px;" }}>
                                        <div className="col-sm-12">
                                            <div className="row">
                                                <div className="col-sm-8">
                                                    <Typography id="modal-modal-title1" variant="h6" component="h2">
                                                        <h3 className="hd" onClick={handleOpen1} style={{ marginTop: "10px", marginBottom: "10px", width: "100% !important" }}>More Filters</h3>
                                                    </Typography>
                                                </div>
                                                <div className="col-sm-4 d-flex justify-content-end">
                                                    <Button size="small" variant="outlined" color="primary" style={{ marginRight: "10px" }} startIcon={<IoSearchOutline />} onClick={handleSearch}>Search</Button>
                                                    <Button onClick={handleClose1} size="small" variant="outlined" color="error" startIcon={<FaRegWindowClose />}>Close</Button>
                                                </div>
                                            </div>
                                        </div>

                                        <Divider style={{ border: "1px solid dimgray", marginTop: "5px" }} />
                                        <Typography id="modal-modal-description1" sx={{ mt: 2 }}>
                                            <div className="col-sm-12">
                                                <div className="row">
                                                    <div className="col-sm-12" style={{ marginTop: "10px" }} >
                                                        <div className="row">

                                                            <div className="col-sm-2" id="zonal">
                                                                <h6 className="hd" style={{ borderRight: "2px solid #eee", marginBottom: "0px" }}>Hospitals</h6>
                                                                <div style={{ width: "100%", height: "100px", overflow: "scroll", borderRight: "2px solid #eee" }} >
                                                                    <FormGroup>
                                                                        <FormControlLabel
                                                                            control={
                                                                                <Checkbox disabled={isFilterVisible('zonal')}
                                                                                    checked={selectedzonals.includes('All')}
                                                                                    onChange={handlezonalToggle('All')}
                                                                                />
                                                                            }
                                                                            label="All" disabled
                                                                        />
                                                                        {(zonalOptions || []).map((o) => (
                                                                            <FormControlLabel
                                                                                key={o?.id ?? toLowerString(o?.name)}
                                                                                control={
                                                                                    <Checkbox disabled
                                                                                        checked={selectedzonals.includes(toLowerString(o?.name))}
                                                                                        onChange={handlezonalToggle(toLowerString(o?.name))}
                                                                                    />
                                                                                }
                                                                                label={o?.name}
                                                                            />
                                                                        ))}
                                                                    </FormGroup>
                                                                </div>
                                                            </div>
                                                            <div className="col-sm-2">
                                                                <h6 className="hd" style={{ borderRight: "2px solid #eee", marginBottom: "0px" }}>Patient Type</h6>
                                                                <div style={{ width: "100%", height: "100px", overflow: "scroll", borderRight: "2px solid #eee" }} >
                                                                    <FormGroup>
                                                                        <FormControlLabel control={<Checkbox disabled />} label="All" />
                                                                        <FormControlLabel control={<Checkbox disabled />} label="OutPatient"  />
                                                                        <FormControlLabel control={<Checkbox disabled />} label="InPatient"  />
                                                                        <FormControlLabel control={<Checkbox disabled />} label="External"  />
                                                                    </FormGroup>
                                                                </div>
                                                            </div>
                                                            <div className="col-sm-2" id="optype">
                                                                <h6 className="hd" style={{ borderRight: "2px solid #eee", marginBottom: "0px" }}>OP Type</h6>
                                                                <div style={{ width: "100%", height: "100px", overflow: "scroll", borderRight: "2px solid #eee" }} >
                                                                    <FormGroup>
                                                                        <FormControlLabel
                                                                            control={
                                                                                <Checkbox disabled={isFilterVisible('optype')}
                                                                                    checked={selectedOpTypes.includes('All')}
                                                                                    onChange={handleOpTypeToggle('All')}
                                                                                />
                                                                            }
                                                                            label="All"
                                                                        />
                                                                        {(opTypeOptions || []).map((o) => (
                                                                            <FormControlLabel
                                                                                key={o?.id ?? toLowerString(o?.name)}
                                                                                control={
                                                                                    <Checkbox disabled={isFilterVisible('optype')}
                                                                                        checked={selectedOpTypes.includes(toLowerString(o?.name))}
                                                                                        onChange={handleOpTypeToggle(toLowerString(o?.name))}
                                                                                    />
                                                                                }
                                                                                label={o?.name}
                                                                            />
                                                                        ))}
                                                                    </FormGroup>
                                                                </div>
                                                            </div>
                                                            <div className="col-sm-2" id="gender">
                                                                <h6 className="hd" style={{ borderRight: "2px solid #eee", marginBottom: "0px" }}>Gender</h6>
                                                                <div style={{ width: "100%", height: "100px", overflow: "scroll", borderRight: "2px solid #eee" }} >
                                                                    <FormGroup>
                                                                        <FormControlLabel
                                                                            control={
                                                                                <Checkbox disabled={isFilterVisible('gender')}
                                                                                    checked={selectedGenders.includes('All')}
                                                                                    onChange={handleGenderToggle('All')}
                                                                                />
                                                                            }
                                                                            label="All"
                                                                        />
                                                                        {(genderOptions || []).map((g) => (
                                                                            <FormControlLabel
                                                                                key={g?.id ?? toLowerString(g?.name)}
                                                                                control={
                                                                                    <Checkbox disabled={isFilterVisible('gender')}
                                                                                        checked={selectedGenders.includes(toLowerString(g?.code))}
                                                                                        onChange={handleGenderToggle(toLowerString(g?.code))}
                                                                                    />
                                                                                }
                                                                                label={g?.name}
                                                                            />
                                                                        ))}
                                                                    </FormGroup>
                                                                </div>
                                                            </div>
                                                            <div className="col-sm-1" >
                                                                <h6 className="hd" style={{ borderRight: "2px solid #eee", marginBottom: "0px" }}>Age</h6>
                                                                <div style={{ width: "100%", height: "100px", overflow: "scroll", borderRight: "2px solid #eee" }} >
                                                                    <div className="col-sm-11" style={{ marginBottom: "10px", paddingTop: "8px" }} >
                                                                        <FormControl className="W-100">
                                                                            <TextField
                                                                                type="number"
                                                                                label="From"
                                                                                variant="outlined"
                                                                                size="small"
                                                                                value={fromAge}
                                                                                onChange={(e) => setFromAge(e.target.value)}
                                                                                inputProps={{ min: 0 }}
                                                                            />
                                                                        </FormControl>
                                                                    </div>
                                                                    <div className="col-sm-11">
                                                                        <FormControl className="W-100">
                                                                            <TextField
                                                                                type="number"
                                                                                label="To"
                                                                                variant="outlined"
                                                                                size="small"
                                                                                value={toAge}
                                                                                onChange={(e) => setToAge(e.target.value)}
                                                                                inputProps={{ min: 0 }}
                                                                            />
                                                                        </FormControl>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                            <div className="col-sm-2" >
                                                                <h6 className="hd" style={{ borderRight: "2px solid #eee", marginBottom: "0px" }}>Date</h6>
                                                                <div style={{ width: "100%", height: "100px", overflow: "scroll", borderRight: "2px solid #eee" }} >
                                                                    <div className="col-sm-11" >
                                                                        <LocalizationProvider dateAdapter={AdapterDayjs}>
                                                                            <DemoContainer components={['DatePicker']}>
                                                                                <DatePicker size="small" label="From Date" format="DD-MM-YYYY"
                                                                                    value={fromDate}
                                                                                    onChange={(val) => setFromDate(normalizeFilterDate(val))} />
                                                                            </DemoContainer>
                                                                        </LocalizationProvider>
                                                                    </div>
                                                                    <div className="col-sm-11">
                                                                        <LocalizationProvider dateAdapter={AdapterDayjs}>
                                                                            <DemoContainer components={['DatePicker']}>
                                                                                <DatePicker size="small" label="To Date" format="DD-MM-YYYY"
                                                                                    value={toDate}
                                                                                    onChange={(val) => setToDate(normalizeFilterDate(val))} />
                                                                            </DemoContainer>
                                                                        </LocalizationProvider>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <Divider style={{ border: "1px solid dimgray", marginTop: "5px" }} />
                                                    <div className="col-sm-12" style={{ marginTop: "10px" }} >
                                                        <div className="row">
                                                            <div className="col-sm-2" id="billtype" >
                                                                <h6 className="hd" style={{ borderRight: "2px solid #eee", marginBottom: "0px" }}>Bill Type</h6>
                                                                <div style={{ width: "100%", height: "130px", overflow: "scroll", borderRight: "2px solid #eee" }} >
                                                                    <FormGroup>
                                                                        <FormControlLabel
                                                                            control={
                                                                                <Checkbox disabled={isFilterVisible('billtype')}
                                                                                    checked={selectedBillTypes.includes('All')}
                                                                                    onChange={handleBillTypeToggle('All')}
                                                                                />
                                                                            }
                                                                            label="All"
                                                                        />
                                                                        {(billTypeOptions || []).map((b) => (
                                                                            <FormControlLabel
                                                                                key={b?.id ?? toLowerString(b?.name)}
                                                                                control={
                                                                                    <Checkbox disabled={isFilterVisible('billtype')}
                                                                                        checked={selectedBillTypes.includes(toLowerString(b?.code))}
                                                                                        onChange={handleBillTypeToggle(toLowerString(b?.code))}
                                                                                    />
                                                                                }
                                                                                label={b?.name}
                                                                            />
                                                                        ))}
                                                                    </FormGroup>
                                                                </div>
                                                            </div>
                                                            <div className="col-sm-2" id="paymode" >
                                                                <h6 className="hd" style={{ borderRight: "2px solid #eee", marginBottom: "0px" }}>Paymode</h6>
                                                                <div style={{ width: "100%", height: "130px", overflow: "scroll", borderRight: "2px solid #eee" }} >
                                                                    <FormGroup>
                                                                        <FormControlLabel
                                                                            control={
                                                                                <Checkbox disabled={isFilterVisible('paymode')}
                                                                                    checked={selectedPaymodes.includes('All')}
                                                                                    onChange={handlePaymodeToggle('All')}
                                                                                />
                                                                            }
                                                                            label="All"
                                                                        />
                                                                        {(paymodeOptions || []).map((p) => (
                                                                            <FormControlLabel
                                                                                key={p?.id ?? toLowerString(p?.name)}
                                                                                control={
                                                                                    <Checkbox disabled={isFilterVisible('paymode')}
                                                                                        checked={selectedPaymodes.includes(toLowerString(p?.name))}
                                                                                        onChange={handlePaymodeToggle(toLowerString(p?.name))}
                                                                                    />
                                                                                }
                                                                                label={toLowerString(p?.name)}
                                                                            />
                                                                        ))}
                                                                    </FormGroup>
                                                                </div>
                                                            </div>
                                                            <div className="col-sm-2" id="upi">
                                                                <h6 className="hd" style={{ borderRight: "2px solid #eee", marginBottom: "0px" }}>UPI Category</h6>
                                                                <div style={{ width: "100%", height: "130px", overflow: "scroll", borderRight: "2px solid #eee" }} >
                                                                    <FormGroup
                                                                        sx={{
                                                                            '& .MuiFormControlLabel-root': {
                                                                                display: 'flex',
                                                                                width: '100%',
                                                                                marginLeft: 0,
                                                                                marginRight: 0,
                                                                            },
                                                                        }}
                                                                    >
                                                                        <FormControlLabel
                                                                            control={
                                                                                <Checkbox disabled={isFilterVisible('upi')}
                                                                                    checked={selectedUpis.includes('All')}
                                                                                    onChange={handleUpiToggle('All')}
                                                                                />
                                                                            }
                                                                            label="All"
                                                                        />
                                                                        {(upiOptions || []).map((g) => (
                                                                            <FormControlLabel
                                                                                key={g?.id ?? toLowerString(g?.name)}
                                                                                control={
                                                                                    <Checkbox disabled={isFilterVisible('upi')}
                                                                                        checked={selectedUpis.includes(toLowerString(g?.name))}
                                                                                        onChange={handleUpiToggle(toLowerString(g?.name))}
                                                                                    />
                                                                                }
                                                                                label={g?.name}
                                                                            />
                                                                        ))}
                                                                    </FormGroup>
                                                                </div>
                                                            </div>
                                                            <div className="col-sm-3" id="patientcategory">
                                                                <h6 className="hd" style={{ borderRight: "2px solid #eee", marginBottom: "0px" }}>Patient Category</h6>
                                                                <div style={{ width: "100%", height: "130px", overflow: "scroll", borderRight: "2px solid #eee" }} >
                                                                    <FormGroup>
                                                                        <FormControlLabel
                                                                            control={
                                                                                <Checkbox disabled={isFilterVisible('patientcategory')}
                                                                                    checked={selectedPatcats.includes('All')}
                                                                                    onChange={handlePatcatToggle('All')}
                                                                                />
                                                                            }
                                                                            label="All"
                                                                        />
                                                                        {(patcatOptions || []).map((p) => (
                                                                            <FormControlLabel
                                                                                key={p?.id ?? toLowerString(p?.name)}
                                                                                control={
                                                                                    <Checkbox disabled={isFilterVisible('patientcategory')}
                                                                                        checked={selectedPatcats.includes(toLowerString(p?.name))}
                                                                                        onChange={handlePatcatToggle(toLowerString(p?.name))}
                                                                                    />
                                                                                }
                                                                                label={toLowerString(p?.name)}
                                                                            />
                                                                        ))}
                                                                    </FormGroup>

                                                                </div>
                                                            </div>
                                                            <div className="col-sm-3" id="company" >
                                                                <h6 className="hd" style={{ borderRight: "2px solid #eee", marginBottom: "0px" }} >Company</h6>
                                                                <div style={{ width: "100%", height: "130px", overflow: "scroll", borderRight: "2px solid #eee" }} >

                                                                    <FormGroup>
                                                                        <FormControlLabel
                                                                            control={
                                                                                <Checkbox disabled={isFilterVisible('company')}
                                                                                    checked={selectedempComp.includes('All')}
                                                                                    onChange={handleempCompToggle('All')}
                                                                                />
                                                                            }
                                                                            label="All"
                                                                        />
                                                                        {(empCompOptions || []).map((p) => (
                                                                            <FormControlLabel
                                                                                key={p?.id ?? toLowerString(p?.name)}
                                                                                control={
                                                                                    <Checkbox disabled={isFilterVisible('company')}
                                                                                        checked={selectedempComp.includes(toLowerString(p?.code))}
                                                                                        onChange={handleempCompToggle(toLowerString(p?.code))}
                                                                                    />
                                                                                }
                                                                                label={toLowerString(p?.name)}
                                                                            />
                                                                        ))}
                                                                    </FormGroup>

                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>`
                                                    <Divider style={{ border: "1px solid dimgray", marginTop: "5px" }} />
                                                    <div className="col-sm-12" style={{ marginTop: "10px" }} >
                                                        <div className="row">
                                                            <div className="col-sm-3" id="department" >
                                                                <h6 className="hd" style={{ borderRight: "2px solid #eee", marginBottom: "0px" }}>Department</h6>
                                                                <div style={{ width: "100%", height: "150px", overflow: "scroll", borderRight: "2px solid #eee" }} >
                                                                    <FormGroup>
                                                                        <FormControlLabel
                                                                            control={
                                                                                <Checkbox disabled={isFilterVisible('department')}
                                                                                    checked={selecteddept.includes('All')}
                                                                                    onChange={handledeptToggle('All')}
                                                                                />
                                                                            }
                                                                            label="All"
                                                                        />
                                                                        {(deptOptions || []).map((p) => (
                                                                            <FormControlLabel
                                                                                key={p?.id ?? toLowerString(p?.name)}
                                                                                control={
                                                                                    <Checkbox disabled={isFilterVisible('department')}
                                                                                        checked={selecteddept.includes(toLowerString(p?.code))}
                                                                                        onChange={handledeptToggle(toLowerString(p?.code))}
                                                                                    />
                                                                                }
                                                                                label={toLowerString(p?.name)}
                                                                            />
                                                                        ))}
                                                                    </FormGroup>
                                                                </div>
                                                            </div>
                                                            <div className="col-sm-3" id="doctorinfo">
                                                                <h6 className="hd" style={{ borderRight: "2px solid #eee", marginBottom: "0px" }}>Doctor Info</h6>
                                                                <div style={{ width: "100%", height: "150px", overflow: "scroll", borderRight: "2px solid #eee" }} >
                                                                    <FormGroup>
                                                                        <FormControlLabel
                                                                            control={
                                                                                <Checkbox disabled={isFilterVisible('doctorinfo')}
                                                                                    checked={selecteddocName.includes('All')}
                                                                                    onChange={handledocnameToggle('All')}
                                                                                />
                                                                            }
                                                                            label="All"
                                                                        />
                                                                        {(docNameOptions || []).map((o) => (
                                                                            <FormControlLabel
                                                                                key={o?.id ?? toLowerString(o?.name)}
                                                                                control={
                                                                                    <Checkbox disabled={isFilterVisible('doctorinfo')}
                                                                                        checked={selecteddocName.includes(toLowerString(o?.code))}
                                                                                        onChange={handledocnameToggle(toLowerString(o?.code))}
                                                                                    />
                                                                                }
                                                                                label={toLowerString(o?.name)}
                                                                            />
                                                                        ))}
                                                                    </FormGroup>
                                                                </div>
                                                            </div>
                                                            <div className="col-sm-3" id="referalinfo" >
                                                                <h6 className="hd" style={{ borderRight: "2px solid #eee", marginBottom: "0px" }}>Referal Info</h6>
                                                                <div style={{ width: "100%", height: "150px", overflow: "scroll", borderRight: "2px solid #eee" }} >
                                                                    <FormGroup>
                                                                        <FormControlLabel
                                                                            control={
                                                                                <Checkbox disabled={isFilterVisible('referalinfo')}
                                                                                    checked={selectedrefDocName.includes('All')}
                                                                                    onChange={handlerefDocnameToggle('All')}
                                                                                />
                                                                            }
                                                                            label="All"
                                                                        />
                                                                        {(refDocNameOptions || []).map((o) => (
                                                                            <FormControlLabel
                                                                                key={o?.id ?? toLowerString(o?.name)}
                                                                                control={
                                                                                    <Checkbox disabled={isFilterVisible('referalinfo')}
                                                                                        checked={selectedrefDocName.includes(toLowerString(o?.code))}
                                                                                        onChange={handlerefDocnameToggle(toLowerString(o?.code))}
                                                                                    />
                                                                                }
                                                                                label={o?.name}
                                                                            />
                                                                        ))}
                                                                    </FormGroup>
                                                                </div>
                                                            </div>
                                                            <div className="col-sm-3" id="wardinfo">
                                                                <h6 className="hd" style={{ borderRight: "2px solid #eee", marginBottom: "0px" }}>Ward Info</h6>
                                                                <div style={{ width: "100%", height: "150px", overflow: "scroll", borderRight: "2px solid #eee" }} >
                                                                    <FormGroup>
                                                                        <FormControlLabel
                                                                            control={
                                                                                <Checkbox disabled={isFilterVisible('wardinfo')}
                                                                                    checked={selectedwordName.includes('All')}
                                                                                    onChange={handlewordnameToggle('All')}
                                                                                />
                                                                            }
                                                                            label="All"
                                                                        />
                                                                        {(wordNameOptions || []).map((o) => (
                                                                            <FormControlLabel
                                                                                key={o?.id ?? toLowerString(o?.name)}
                                                                                control={
                                                                                    <Checkbox disabled={isFilterVisible('wardinfo')}
                                                                                        checked={selectedwordName.includes(toLowerString(o?.code))}
                                                                                        onChange={handlewordnameToggle(toLowerString(o?.code))}
                                                                                    />
                                                                                }
                                                                                label={o?.name}
                                                                            />
                                                                        ))}
                                                                    </FormGroup>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </Typography>
                                    </Box>
                                </Modal>
                            </div>
                        </div>

                        <div className="table-responsive" style={{ marginTop: "10px", width: "100%" }}>
                            <DataGrid
                                key={`${activeType}-${searchText}`}
                                rows={filteredRows}
                                className="table-bordered"
                                columns={columns}
                                loading={loading}
                                getRowId={getPatientRowId}
                                getRowClassName={(params) => {
                                    const v = params?.row?.finalDBlling;
                                    return typeof v === 'string' && v.trim().toLowerCase() === 'no'
                                        ? 'finalBillingNo'
                                        : '';
                                }}
                                rowHeight={activeType === "PackagePatients" ? 85 : 50}
                                pageSizeOptions={[10, 25, 50]}
                                paginationModel={paginationModel}
                                onPaginationModelChange={setPaginationModel}
                                disableRowSelectionOnClick
                                disableColumnSorting
                                disableColumnFilter
                                disableColumnMenu
                                slots={{ toolbar: null }}
                                sx={{
                                    border: '1px solid #ddd',
                                    '& .MuiDataGrid-columnHeaders': { backgroundColor: '#f5f5f5', fontWeight: 700 },
                                    '& .MuiDataGrid-row:nth-of-type(odd)': { backgroundColor: '#ffffff' },
                                    '& .MuiDataGrid-row:nth-of-type(even)': { backgroundColor: '#f0f7ff' },
                                    '& .MuiDataGrid-row:hover': { backgroundColor: '#fef9f0' },
                                    '& .MuiDataGrid-row.finalBillingNo': { backgroundColor: '#fff59d !important' },
                                    '& .MuiDataGrid-row.finalBillingNo:hover': { backgroundColor: '#fff176 !important' },
                                }}
                            />
                        </div>
                    </div>
                </div>


            </div>
        </>
    )
}

export default PatientsList;



