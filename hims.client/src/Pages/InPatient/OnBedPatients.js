import { Link } from "react-router-dom";
import { useState, useEffect, useRef } from "react";
import TextField from '@mui/material/TextField';
import FormControl from '@mui/material/FormControl';
import MenuItem from '@mui/material/MenuItem';
import InputLabel from '@mui/material/InputLabel';
import Select from '@mui/material/Select';
import { Divider } from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import { FaBed } from "react-icons/fa";
import axios from "axios";
import { BsArrowsFullscreen } from "react-icons/bs";

const OnBedPatients = () => {

    const [selectDoctorType, setSelectDoctorType] = useState('');
    const [selectWardName, setSelectWardName] = useState('');
    const [selectFloorType, setSelectFloorType] = useState('');
    const [searchText, setSearchText] = useState('');

    const [floorTypes, setFloorTypes] = useState([]);
    const [wardNames, setWardNames] = useState([]);
    const [doctorNames, setDoctorNames] = useState([]);
    const [patients, setPatients] = useState([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const fetchPatients = () => {
            setLoading(true);
            axios.get("/api/OnBedPatients/OnBedPatientsList")
                .then(r => setPatients(Array.isArray(r.data) ? r.data : []))
                .catch(e => console.error("Error fetching patients:", e))
                .finally(() => setLoading(false));
        };

        axios.get("/api/OnBedPatients/FloorTypeMasterList")
            .then(r => setFloorTypes(Array.isArray(r.data) ? r.data : []))
            .catch(e => console.error("Error fetching floors:", e));

        axios.get("/api/OnBedPatients/WardNamesList")
            .then(r => setWardNames(Array.isArray(r.data) ? r.data : []))
            .catch(e => console.error("Error fetching wards:", e));

        axios.get("/api/OnBedPatients/DocNamesList")
            .then(r => setDoctorNames(Array.isArray(r.data) ? r.data : []))
            .catch(e => console.error("Error fetching doctors:", e));

        fetchPatients();

        const intervalId = setInterval(fetchPatients, 60000);

        return () => clearInterval(intervalId);
    }, []);

    const selectedFloor = floorTypes.find(f => f.id === selectFloorType)?.name;
    const selectedWard = wardNames.find(w => w.id === selectWardName)?.name;
    const selectedDocName = doctorNames.find(d => d.id === selectDoctorType)?.name?.toLowerCase();

    const search = searchText?.toLowerCase() || '';

    const filteredPatients = patients.filter(p => {

        //  Floor filter
        const matchFloor = !selectFloorType || p.floorNo === selectedFloor;

        //  Ward filter
        const matchWard = !selectWardName || p.wardName === selectedWard;

        //  Doctor filter 
        const matchDoc = !selectDoctorType || selectedDocName.includes(p.docName?.toLowerCase() ?? '');
        //  Search filter 
        const matchSearch = !search || [
            p.name,
            p.ipNo,
            p.umrNo,
            p.ipfgName,
            p.docName,
            p.gender,
            String(p.phoneno ?? '')
        ].some(v => v?.toLowerCase().includes(search));

        return matchFloor && matchWard && matchDoc && matchSearch;
    });

    const formatDate = (val) => {
        if (!val) return '-';
        return new Date(val).toLocaleDateString('en-GB');
    };

    const wrapAtWord = (text, maxChars = 20) => {
        if (!text) return '-';
        // Insert zero-width space every maxChars to force CSS wrap
        return text.replace(new RegExp(`(.{${maxChars}})`, 'g'), '$1\u200B');
    };

    const columns = [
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
            field: 'name', headerName: 'Patient Details', flex: 1, minWidth: 120, textAlign: 'center',
            renderCell: ({ row }) => (
                <div style={{ lineHeight: 1.4, padding: '4px 0' }}>
                    <div style={{ fontSize: '11px' }}><strong>{row.preFix} {row.name}</strong></div>
                    <div style={{ fontSize: '11px', color: '#555' }}>
                        {row.age ?? '-'} Years | {row.gender} 
                    </div>
                </div>
            ),
        },
        {
            field: 'ipNo', headerName: 'Admission Details', flex: 1, minWidth: 200, textAlign: 'center',
            renderCell: ({ row }) => (
                <div style={{ lineHeight: 1.4, padding: '4px 0' }}>
                    <div style={{ fontSize: '11px'}}>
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
            field: 'docName', headerName: 'Doctor', width: 200, textAlign: 'center',
            renderCell: ({ row }) => (
                <div style={{ lineHeight: 1.4, padding: '4px 0' }}>
                    <div style={{ fontSize: '11px' }}><strong>{row.docName ?? '-'}</strong></div>
                    <div style={{ fontSize: '11px', color: '#555' }}>{row.department ?? '-'}</div>
                </div>
            ),
        },
        {
            field: 'doctor2Name', headerName: 'Doctor1', width: 200, textAlign: 'center',
            renderCell: ({ row }) => (
                <div style={{ lineHeight: 1.4, padding: '4px 0' }}>
                    <div style={{ fontSize: '11px' }}><strong>{row.doctor2Name ?? '-'}</strong></div>
                    <div style={{ fontSize: '11px', color: '#555' }}>{row.department1 ?? '-'}</div>
                </div>
            ),
        },
        {
            field: 'floorNo', headerName: 'Floor', width: 110, textAlign: 'center',
            renderCell: ({ value }) => <div style={{ fontSize: '11px', lineHeight: 1.4, padding: '4px 0' }}>{value ?? '-'}</div>,
        },
        {
            field: 'wardName', headerName: 'Ward', width: 140, textAlign: 'center',
            renderCell: ({ value }) => <div style={{ fontSize: '11px', whiteSpace: 'normal', lineHeight: 1.4, padding: '4px 0' }}>{wrapAtWord(value ?? '-')}</div>,
        },
    ];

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
        <div className="right-content">

            <div className="breadcrumb flat" style={{ marginTop: "30px", marginBottom: "0px" }}>
                <Link href="#">Home</Link>
                <Link href="#">Patient Search</Link>
                <Link href="#" className="active">OnBed Patients</Link>
            </div>

            <div className="col-sm-12">
                <div className="card shadow border-0" ref={elementRef} style={{ background: '#fff', padding: '10px', margin: "0px 0px" }}>

                    {/* Filters */}
                    <div className="row align-items-center">
                        <div className="col-sm-2">
                            <h3 className="hd" style={{ marginTop: '5px', marginBottom: '5px' }}>OnBed Patients</h3>
                        </div>
                        <div className="col-sm-2">
                            
                        </div>
                        <div className="col-sm-3">
                            
                        </div>
                        <div className="col-sm-3">
                            
                        </div>
                        <div className="col-sm-2 d-flex justify-content-end">
                            <button color="warning" style={{ fontSize: '15px', padding: '0px', border: 'none', background: 'transparent', marginBottom:'5px' }} onClick={toggleFullscreen}><BsArrowsFullscreen /></button>
                        </div>
                    </div>

                    <Divider style={{ border: '1px solid dimgray' }} />

                    <div className="row align-items-center" style={{ marginTop: '10px', marginBottom: '5px' }}>
                        <div className="col-sm-3">
                            <FormControl size="small" fullWidth>
                                <InputLabel id="lbl-floor">Floor Type</InputLabel>
                                <Select labelId="lbl-floor" value={selectFloorType} label="Floor Type"
                                    onChange={e => setSelectFloorType(e.target.value)}>
                                    <MenuItem value=""><em>All</em></MenuItem>
                                    {floorTypes.map(f => <MenuItem key={f.id} value={f.id}>{f.name}</MenuItem>)}
                                </Select>
                            </FormControl>
                        </div>
                        <div className="col-sm-3">
                            <FormControl size="small" fullWidth>
                                <InputLabel id="lbl-ward">Ward Name</InputLabel>
                                <Select labelId="lbl-ward" value={selectWardName} label="Ward Name"
                                    onChange={e => setSelectWardName(e.target.value)}
                                    MenuProps={{ PaperProps: { sx: { '& .MuiMenuItem-root': { wordBreak: "break-word", whiteSpace: 'normal' } } } }}>
                                    <MenuItem value=""><em>All</em></MenuItem>
                                    {wardNames.map(w => (
                                        <MenuItem key={w.id} value={w.id}
                                            sx={{ whiteSpace: 'normal', wordBreak: 'break-word', maxWidth: 300 }}>
                                            {wrapAtWord(w.name)}
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                        </div>
                        <div className="col-sm-3">
                            <FormControl size="small" fullWidth>
                                <InputLabel id="lbl-doc">Doctor</InputLabel>
                                <Select labelId="lbl-doc" value={selectDoctorType} label="Doctor"
                                    onChange={e => setSelectDoctorType(e.target.value)}>
                                    <MenuItem value=""><em>All</em></MenuItem>
                                    {doctorNames.map(d => <MenuItem key={d.id} value={d.id}>{d.name}</MenuItem>)}
                                </Select>
                            </FormControl>
                        </div>
                        <div className="col-sm-3 d-flex justify-content-end">
                            <TextField label="Search" variant="outlined" size="small" fullWidth
                                value={searchText} onChange={e => setSearchText(e.target.value)} />
                        </div>
                    </div>

                    {/* DataGrid */}
                    <div style={{ marginTop: '10px', width: '100%' }}>
                        <DataGrid
                            rows={filteredPatients}
                            columns={columns}
                            loading={loading}
                            getRowId={(row) => row.id}
                            rowHeight={45}
                            pageSizeOptions={[10, 25, 50]}
                            initialState={{ pagination: { paginationModel: { pageSize: 10 } } }}
                            disableRowSelectionOnClick
                            disableColumnSorting
                            disableColumnFilter
                            disableColumnMenu
                            slots={{ toolbar: null }}
                            sx={{
                                border: '1px solid #ddd',
                                '& .MuiDataGrid-columnHeaders': { backgroundColor: '#f5f5f5', fontWeight: 700 },
                                '& .MuiDataGrid-row:hover': { backgroundColor: '#fef9f0' },
                            }}
                        />
                    </div>

                </div>
            </div>
        </div>
    );
};

export default OnBedPatients;
