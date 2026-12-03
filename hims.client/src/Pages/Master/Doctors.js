import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Link } from 'react-router-dom';
import TextField from '@mui/material/TextField';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import Divider from '@mui/material/Divider';
import Chip from '@mui/material/Chip';
import Tooltip from '@mui/material/Tooltip';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogActions from '@mui/material/DialogActions';
import CircularProgress from '@mui/material/CircularProgress';
import Backdrop from '@mui/material/Backdrop';
import { DataGrid } from '@mui/x-data-grid';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import dayjs from 'dayjs';
import axios from 'axios';

import { FiUserPlus } from 'react-icons/fi';
import { BiSolidSave } from 'react-icons/bi';
import { GrEdit } from 'react-icons/gr';
import { MdDeleteOutline, MdOutlineCancel, MdOutlineFileDownload } from 'react-icons/md';
import { AiOutlineClear } from 'react-icons/ai';
import { IoMdAdd } from 'react-icons/io';
import { FaRegStar, FaStar, FaStarHalfAlt, FaCamera } from 'react-icons/fa';
import { FiEye } from 'react-icons/fi';
import { TbReportSearch } from 'react-icons/tb';

import CommonToast, { useCommonToast } from '../../Components/CommonToast';

// ─── Constants ────────────────────────────────────────────────────────────────

const DAYS_OF_WEEK = [
    { value: 1, label: 'Monday', short: 'Mon' },
    { value: 2, label: 'Tuesday', short: 'Tue' },
    { value: 3, label: 'Wednesday', short: 'Wed' },
    { value: 4, label: 'Thursday', short: 'Thu' },
    { value: 5, label: 'Friday', short: 'Fri' },
    { value: 6, label: 'Saturday', short: 'Sat' },
    { value: 0, label: 'Sunday', short: 'Sun' },
];

const EMPTY_FORM = {
    doctorCode: '',
    doctorName: '',
    gender: '',
    specialtyId: '',
    departmentId: '',
    designationId: '',
    categoryId: '',
    isOP: false,
    isIP: false,
    isEmergency: false,
    isPanelDoctor: false,
    status: 'Active',
    registrationNo: '',
    registrationCouncilId: '',
    registrationValidTill: null,
    mobile: '',
    email: '',
    landline: '',
    consultationRoomId: '',
    reportingToId: '',
    opCharge: '',
    ipCharge: '',
    emergencyCharge: '',
    opValidityDays: '',
    addressLine1: '',
    addressLine2: '',
    city: '',
    stateId: '',
    pincode: '',
    remarks: '',
};

const EMPTY_SCHEDULE_ROW = { dayOfWeek: '', startTime: '', endTime: '', isClosed: false };

// ─── Helper: star rating display ──────────────────────────────────────────────

const StarRating = ({ value = 0, max = 5 }) => {
    const stars = [];
    for (let i = 1; i <= max; i++) {
        if (value >= i) stars.push(<FaStar key={i} color="#f5a623" />);
        else if (value >= i - 0.5) stars.push(<FaStarHalfAlt key={i} color="#f5a623" />);
        else stars.push(<FaRegStar key={i} color="#ccc" />);
    }
    return <span style={{ display: 'inline-flex', gap: 2 }}>{stars}</span>;
};

// ─── Component ────────────────────────────────────────────────────────────────

const Doctors = () => {

    const { toastState, showToast, handleToastClose } = useCommonToast();

    // ── master lookups ────────────────────────────────────────────────────────
    const [masters, setMasters] = useState({
        specialty: [],
        department: [],
        designation: [],
        category: [],
        registrationCouncil: [],
        consultationRoom: [],
        state: [],
        reportingDoctor: [],
    });

    // ── form state ────────────────────────────────────────────────────────────
    const [form, setForm] = useState({ ...EMPTY_FORM });
    const [errors, setErrors] = useState({});
    const [scheduleRows, setScheduleRows] = useState([]);
    const [photoFile, setPhotoFile] = useState(null);
    const [photoPreview, setPhotoPreview] = useState(null);
    const photoInputRef = useRef(null);

    // ── page mode: NEW | VIEW | EDIT ──────────────────────────────────────────
    const [mode, setMode] = useState('NEW');          // NEW | VIEW | EDIT
    const [selectedDoctorId, setSelectedDoctorId] = useState(null);
    const [isSaving, setIsSaving] = useState(false);
    const [isLoadingForm, setIsLoadingForm] = useState(false);

    // ── quick info ────────────────────────────────────────────────────────────
    const [quickInfo, setQuickInfo] = useState(null);

    // ── grid / list ───────────────────────────────────────────────────────────
    const [doctors, setDoctors] = useState([]);
    const [totalCount, setTotalCount] = useState(0);
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [isGridLoading, setIsGridLoading] = useState(false);

    // ── search & filters ─────────────────────────────────────────────────────
    const [searchText, setSearchText] = useState('');
    const [filterSpecialty, setFilterSpecialty] = useState('');
    const [filterDepartment, setFilterDepartment] = useState('');
    const [filterStatus, setFilterStatus] = useState('');

    // ── delete confirmation dialog ────────────────────────────────────────────
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [deleteReason, setDeleteReason] = useState('');
    const [doctorToDelete, setDoctorToDelete] = useState(null);

    // ── unsaved changes confirmation ──────────────────────────────────────────
    const [clearDialogOpen, setClearDialogOpen] = useState(false);

    // ─────────────────────────────────────────────────────────────────────────
    //  Fetch master lookups on mount
    // ─────────────────────────────────────────────────────────────────────────
    const fetchMasters = useCallback(async () => {
        const types = ['specialty', 'department', 'designation', 'category', 'registrationCouncil', 'consultationRoom', 'state'];
        try {
            const results = await Promise.allSettled(
                types.map(t => axios.get(`/api/master-lookups?type=${t}`))
            );
            const updated = {};
            types.forEach((t, i) => {
                if (results[i].status === 'fulfilled') {
                    updated[t] = results[i].value.data ?? [];
                } else {
                    updated[t] = [];
                }
            });
            // reporting doctor lookup reuses specialty list for now; replace with real endpoint
            const repRes = await axios.get('/api/doctors?page=1&pageSize=200&status=Active').catch(() => ({ data: { items: [] } }));
            updated.reportingDoctor = (repRes.data?.items ?? []).map(d => ({
                id: d.doctorId ?? d.id,
                name: d.doctorName ?? d.name,
            }));
            setMasters(prev => ({ ...prev, ...updated }));
        } catch {
            // masters silently degrade; user can still type free text
        }
    }, []);

    useEffect(() => { fetchMasters(); }, [fetchMasters]);

    // ─────────────────────────────────────────────────────────────────────────
    //  Fetch doctor list
    // ─────────────────────────────────────────────────────────────────────────
    const fetchDoctors = useCallback(() => {
        setIsGridLoading(true);
        const params = new URLSearchParams({
            page,
            pageSize,
            ...(searchText && { search: searchText }),
            ...(filterSpecialty && { specialtyId: filterSpecialty }),
            ...(filterDepartment && { departmentId: filterDepartment }),
            ...(filterStatus && { status: filterStatus }),
        });
        axios.get(`/api/doctors?${params}`)
            .then(res => {
                const rawItems = res.data?.items ?? res.data ?? [];
                const normalized = rawItems.map((item, idx) => ({
                    id: item.doctorId ?? item.id ?? `row-${idx}`,
                    doctorId: item.doctorId ?? item.id,
                    doctorCode: item.doctorCode ?? '',
                    doctorName: item.doctorName ?? '',
                    specialty: item.specialtyName ?? item.specialty ?? '',
                    department: item.departmentName ?? item.department ?? '',
                    opCharge: item.opCharge ?? 0,
                    ipCharge: item.ipCharge ?? 0,
                    emergencyCharge: item.emergencyCharge ?? 0,
                    opValidityDays: item.opValidityDays ?? 0,
                    noOfReviews: item.noOfReviews ?? 0,
                    avgRating: item.avgRating ?? 0,
                    status: item.status ?? 'Active',
                    dailyTimingsSummary: item.dailyTimingsSummary ?? '',
                }));
                setDoctors(normalized);
                setTotalCount(res.data?.totalCount ?? normalized.length);
            })
            .catch(() => {
                setDoctors([]);
                setTotalCount(0);
            })
            .finally(() => setIsGridLoading(false));
    }, [page, pageSize, searchText, filterSpecialty, filterDepartment, filterStatus]);

    useEffect(() => { fetchDoctors(); }, [fetchDoctors]);

    // ─────────────────────────────────────────────────────────────────────────
    //  Quick info for selected doctor
    // ─────────────────────────────────────────────────────────────────────────
    const fetchQuickInfo = useCallback(async (id) => {
        if (!id) return;
        try {
            const res = await axios.get(`/api/doctors/${id}/quick-info`);
            setQuickInfo(res.data);
        } catch {
            setQuickInfo(null);
        }
    }, []);

    // ─────────────────────────────────────────────────────────────────────────
    //  Form helpers
    // ─────────────────────────────────────────────────────────────────────────
    const handleChange = (field) => (e) => {
        const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
        setForm(prev => ({ ...prev, [field]: value }));
        if (errors[field]) setErrors(prev => { const n = { ...prev }; delete n[field]; return n; });
    };

    const handleDateChange = (field) => (val) => {
        setForm(prev => ({ ...prev, [field]: val }));
        if (errors[field]) setErrors(prev => { const n = { ...prev }; delete n[field]; return n; });
    };

    // ─────────────────────────────────────────────────────────────────────────
    //  Schedule row helpers
    // ─────────────────────────────────────────────────────────────────────────
    const addScheduleRow = () => {
        setScheduleRows(prev => [...prev, { ...EMPTY_SCHEDULE_ROW, _key: Date.now() }]);
    };

    const removeScheduleRow = (index) => {
        setScheduleRows(prev => prev.filter((_, i) => i !== index));
    };

    const updateScheduleRow = (index, field, value) => {
        setScheduleRows(prev => prev.map((row, i) => i === index ? { ...row, [field]: value } : row));
    };

    // ─────────────────────────────────────────────────────────────────────────
    //  Photo handling
    // ─────────────────────────────────────────────────────────────────────────
    const handlePhotoChange = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const allowedTypes = ['image/jpeg', 'image/png'];
        if (!allowedTypes.includes(file.type)) {
            showToast('Only JPG/PNG images are allowed.', 'error');
            return;
        }
        if (file.size > 1 * 1024 * 1024) {
            showToast('Photo must be less than 1 MB.', 'error');
            return;
        }
        setPhotoFile(file);
        setPhotoPreview(URL.createObjectURL(file));
    };

    const handleRemovePhoto = () => {
        setPhotoFile(null);
        setPhotoPreview(null);
        if (photoInputRef.current) photoInputRef.current.value = '';
    };

    // ─────────────────────────────────────────────────────────────────────────
    //  Validation
    // ─────────────────────────────────────────────────────────────────────────
    const validate = () => {
        const e = {};
        if (!form.doctorName.trim()) e.doctorName = 'Doctor Name is required.';
        else if (form.doctorName.trim().length < 2) e.doctorName = 'Min 2 characters.';
        if (!form.gender) e.gender = 'Gender is required.';
        if (!form.specialtyId) e.specialtyId = 'Specialty is required.';
        if (!form.departmentId) e.departmentId = 'Department is required.';
        if (!form.registrationNo.trim()) e.registrationNo = 'Registration No. is required.';
        if (!form.registrationCouncilId) e.registrationCouncilId = 'Registration Council is required.';
        if (!form.mobile.trim()) e.mobile = 'Mobile is required.';
        else if (!/^\d{10}$/.test(form.mobile.trim())) e.mobile = 'Enter valid 10-digit mobile.';
        if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) e.email = 'Invalid email format.';
        if (!form.isOP && !form.isIP && !form.isEmergency) e.serviceFlags = 'At least one of OP/IP/Emergency must be selected.';
        if (form.opCharge !== '' && Number(form.opCharge) < 0) e.opCharge = 'Cannot be negative.';
        if (form.ipCharge !== '' && Number(form.ipCharge) < 0) e.ipCharge = 'Cannot be negative.';
        if (form.emergencyCharge !== '' && Number(form.emergencyCharge) < 0) e.emergencyCharge = 'Cannot be negative.';
        if (form.opValidityDays !== '' && (isNaN(Number(form.opValidityDays)) || Number(form.opValidityDays) < 0 || Number(form.opValidityDays) > 365))
            e.opValidityDays = 'Must be 0–365.';
        if (form.pincode && !/^\d{6}$/.test(form.pincode)) e.pincode = 'Pincode must be 6 digits.';

        // schedule overlaps
        const daySlots = {};
        for (const row of scheduleRows) {
            if (row.isClosed || !row.dayOfWeek || !row.startTime || !row.endTime) continue;
            if (row.endTime <= row.startTime) {
                e.schedule = 'End time must be after start time.';
                break;
            }
            if (!daySlots[row.dayOfWeek]) daySlots[row.dayOfWeek] = [];
            for (const existing of daySlots[row.dayOfWeek]) {
                if (row.startTime < existing.end && row.endTime > existing.start) {
                    e.schedule = `Overlapping slots for ${DAYS_OF_WEEK.find(d => d.value === Number(row.dayOfWeek))?.label}.`;
                    break;
                }
            }
            daySlots[row.dayOfWeek].push({ start: row.startTime, end: row.endTime });
            if (e.schedule) break;
        }

        setErrors(e);
        return Object.keys(e).length === 0;
    };

    // ─────────────────────────────────────────────────────────────────────────
    //  Build payload
    // ─────────────────────────────────────────────────────────────────────────
    const buildPayload = () => ({
        doctorName: form.doctorName.trim(),
        gender: form.gender,
        specialtyId: Number(form.specialtyId),
        departmentId: Number(form.departmentId),
        designationId: form.designationId ? Number(form.designationId) : null,
        categoryId: form.categoryId ? Number(form.categoryId) : null,
        isOP: form.isOP,
        isIP: form.isIP,
        isEmergency: form.isEmergency,
        isPanelDoctor: form.isPanelDoctor,
        status: form.status,
        registrationNo: form.registrationNo.trim(),
        registrationCouncilId: Number(form.registrationCouncilId),
        registrationValidTill: form.registrationValidTill ? dayjs(form.registrationValidTill).format('YYYY-MM-DD') : null,
        mobile: form.mobile.trim(),
        email: form.email.trim() || null,
        landline: form.landline.trim() || null,
        consultationRoomId: form.consultationRoomId ? Number(form.consultationRoomId) : null,
        reportingToId: form.reportingToId ? Number(form.reportingToId) : null,
        opCharge: form.opCharge !== '' ? Number(form.opCharge) : null,
        ipCharge: form.ipCharge !== '' ? Number(form.ipCharge) : null,
        emergencyCharge: form.emergencyCharge !== '' ? Number(form.emergencyCharge) : null,
        opValidityDays: form.opValidityDays !== '' ? Number(form.opValidityDays) : null,
        addressLine1: form.addressLine1.trim() || null,
        addressLine2: form.addressLine2.trim() || null,
        city: form.city.trim() || null,
        stateId: form.stateId ? Number(form.stateId) : null,
        pincode: form.pincode.trim() || null,
        remarks: form.remarks.trim() || null,
        schedule: scheduleRows
            .filter(r => r.dayOfWeek)
            .map(r => ({
                dayOfWeek: Number(r.dayOfWeek),
                startTime: r.isClosed ? null : r.startTime || null,
                endTime: r.isClosed ? null : r.endTime || null,
                isActive: !r.isClosed,
            })),
    });

    // ─────────────────────────────────────────────────────────────────────────
    //  Save / Update
    // ─────────────────────────────────────────────────────────────────────────
    const handleSave = async () => {
        if (!validate()) return;
        try {
            setIsSaving(true);
            const payload = buildPayload();
            let doctorId = selectedDoctorId;

            if (mode === 'NEW') {
                const res = await axios.post('/api/doctors', payload);
                doctorId = res.data?.id ?? res.data?.doctorId;
                showToast('Doctor saved successfully.', 'success');
            } else {
                await axios.put(`/api/doctors/${selectedDoctorId}`, payload);
                showToast('Doctor updated successfully.', 'success');
            }

            // upload photo if selected
            if (photoFile && doctorId) {
                const fd = new FormData();
                fd.append('photo', photoFile);
                await axios.post(`/api/doctors/${doctorId}/photo`, fd).catch(() => { });
            }

            fetchDoctors();
            handleNew();
        } catch (err) {
            const msg = err.response?.data?.message || err.response?.data?.title || err.message || 'Save failed.';
            showToast(msg, 'error');
        } finally {
            setIsSaving(false);
        }
    };

    // ─────────────────────────────────────────────────────────────────────────
    //  Load doctor into form
    // ─────────────────────────────────────────────────────────────────────────
    const loadDoctor = useCallback(async (id, viewMode = 'VIEW') => {
        try {
            setIsLoadingForm(true);
            const res = await axios.get(`/api/doctors/${id}`);
            const d = res.data;
            setForm({
                doctorCode: d.doctorCode ?? '',
                doctorName: d.doctorName ?? '',
                gender: d.gender ?? '',
                specialtyId: d.specialtyId ?? '',
                departmentId: d.departmentId ?? '',
                designationId: d.designationId ?? '',
                categoryId: d.categoryId ?? '',
                isOP: d.isOP ?? false,
                isIP: d.isIP ?? false,
                isEmergency: d.isEmergency ?? false,
                isPanelDoctor: d.isPanelDoctor ?? false,
                status: d.status ?? 'Active',
                registrationNo: d.registrationNo ?? '',
                registrationCouncilId: d.registrationCouncilId ?? '',
                registrationValidTill: d.registrationValidTill ? dayjs(d.registrationValidTill) : null,
                mobile: d.mobile ?? '',
                email: d.email ?? '',
                landline: d.landline ?? '',
                consultationRoomId: d.consultationRoomId ?? '',
                reportingToId: d.reportingToId ?? '',
                opCharge: d.opCharge ?? '',
                ipCharge: d.ipCharge ?? '',
                emergencyCharge: d.emergencyCharge ?? '',
                opValidityDays: d.opValidityDays ?? '',
                addressLine1: d.addressLine1 ?? '',
                addressLine2: d.addressLine2 ?? '',
                city: d.city ?? '',
                stateId: d.stateId ?? '',
                pincode: d.pincode ?? '',
                remarks: d.remarks ?? '',
            });
            setScheduleRows(
                (d.schedule ?? []).map(s => ({
                    dayOfWeek: s.dayOfWeek ?? '',
                    startTime: s.startTime ?? '',
                    endTime: s.endTime ?? '',
                    isClosed: !s.isActive,
                    _key: Math.random(),
                }))
            );
            setPhotoPreview(d.photoPath ? `/api/doctors/${id}/photo` : null);
            setPhotoFile(null);
            setSelectedDoctorId(id);
            setMode(viewMode);
            setErrors({});
            fetchQuickInfo(id);
        } catch (err) {
            showToast('Failed to load doctor details.', 'error');
        } finally {
            setIsLoadingForm(false);
        }
    }, [fetchQuickInfo, showToast]);

    // ─────────────────────────────────────────────────────────────────────────
    //  Toolbar actions
    // ─────────────────────────────────────────────────────────────────────────
    const handleNew = () => {
        setForm({ ...EMPTY_FORM });
        setScheduleRows([]);
        setPhotoFile(null);
        setPhotoPreview(null);
        setSelectedDoctorId(null);
        setMode('NEW');
        setErrors({});
        setQuickInfo(null);
        if (photoInputRef.current) photoInputRef.current.value = '';
    };

    const handleClear = () => { setClearDialogOpen(true); };
    const confirmClear = () => { handleNew(); setClearDialogOpen(false); };

    const handleDelete = (doctorId, doctorName) => {
        setDoctorToDelete({ id: doctorId, name: doctorName });
        setDeleteReason('');
        setDeleteDialogOpen(true);
    };

    const confirmDelete = async () => {
        if (!deleteReason.trim()) { showToast('Please enter a reason for deactivation.', 'warning'); return; }
        try {
            setIsSaving(true);
            await axios.patch(`/api/doctors/${doctorToDelete.id}/status`, {
                status: 'Inactive',
                reason: deleteReason.trim(),
            });
            showToast('Doctor deactivated successfully.', 'success');
            setDeleteDialogOpen(false);
            setDoctorToDelete(null);
            fetchDoctors();
            if (selectedDoctorId === doctorToDelete.id) handleNew();
        } catch (err) {
            showToast(err.response?.data?.message || 'Deactivate failed.', 'error');
        } finally {
            setIsSaving(false);
        }
    };

    // ─────────────────────────────────────────────────────────────────────────
    //  Export
    // ─────────────────────────────────────────────────────────────────────────
    const handleExport = async () => {
        try {
            const params = new URLSearchParams({
                ...(searchText && { search: searchText }),
                ...(filterSpecialty && { specialtyId: filterSpecialty }),
                ...(filterDepartment && { departmentId: filterDepartment }),
                ...(filterStatus && { status: filterStatus }),
            });
            const res = await axios.get(`/api/doctors/export?${params}`, { responseType: 'blob' });
            const url = URL.createObjectURL(res.data);
            const a = document.createElement('a');
            a.href = url;
            a.download = `DoctorMaster_${dayjs().format('YYYYMMDD_HHmmss')}.xlsx`;
            a.click();
            URL.revokeObjectURL(url);
        } catch {
            showToast('Export failed.', 'error');
        }
    };

    const isReadOnly = mode === 'VIEW';

    // ─────────────────────────────────────────────────────────────────────────
    //  DataGrid columns
    // ─────────────────────────────────────────────────────────────────────────
    const columns = [
        { field: 'id', headerName: 'SL.No', width: 60, renderCell: (p) => p.api.getSortedRowIds().indexOf(p.id) + 1 },
        { field: 'doctorCode', headerName: 'Doctor Code', width: 110 },
        { field: 'doctorName', headerName: 'Doctor Name', flex: 1, minWidth: 150 },
        { field: 'specialty', headerName: 'Specialty', flex: 1, minWidth: 120 },
        { field: 'department', headerName: 'Department', flex: 1, minWidth: 120 },
        { field: 'opCharge', headerName: 'OP Charge', width: 90, valueFormatter: (value) => value != null ? `₹${Number(value).toFixed(2)}` : '-' },
        { field: 'ipCharge', headerName: 'IP Charge', width: 90, valueFormatter: (value) => value != null ? `₹${Number(value).toFixed(2)}` : '-' },
        { field: 'emergencyCharge', headerName: 'Emg. Charge', width: 100, valueFormatter: (value) => value != null ? `₹${Number(value).toFixed(2)}` : '-' },
        { field: 'opValidityDays', headerName: 'OP Validity', width: 90 },
        {
            field: 'dailyTimingsSummary', headerName: 'Daily Timings', width: 120,
            renderCell: (p) => (
                <Tooltip title={p.value || 'No timings set'} arrow>
                    <span style={{ fontSize: 11, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {p.value || <em style={{ color: '#999' }}>—</em>}
                    </span>
                </Tooltip>
            ),
        },
        { field: 'noOfReviews', headerName: 'Reviews', width: 80 },
        {
            field: 'status', headerName: 'Status', width: 90,
            renderCell: (p) => (
                <Chip
                    label={p.value}
                    size="small"
                    color={p.value === 'Active' ? 'success' : 'default'}
                    variant="outlined"
                    sx={{ fontSize: 10 }}
                />
            ),
        },
        {
            field: 'actions', headerName: 'Actions', width: 110, sortable: false,
            renderCell: (p) => (
                <span>
                    <Tooltip title="View">
                        <IconButton size="small" color="info" onClick={() => loadDoctor(p.row.doctorId, 'VIEW')}>
                            <FiEye size={14} />
                        </IconButton>
                    </Tooltip>
                    <Tooltip title="Edit">
                        <IconButton size="small" color="warning" onClick={() => loadDoctor(p.row.doctorId, 'EDIT')}>
                            <GrEdit size={14} />
                        </IconButton>
                    </Tooltip>
                    <Tooltip title="Deactivate">
                        <IconButton size="small" color="error" onClick={() => handleDelete(p.row.doctorId, p.row.doctorName)}>
                            <MdDeleteOutline size={16} />
                        </IconButton>
                    </Tooltip>
                </span>
            ),
        },
    ];

    // ─────────────────────────────────────────────────────────────────────────
    //  Render helpers
    // ─────────────────────────────────────────────────────────────────────────
    const getMasterOptions = (key) => masters[key] ?? [];

    const renderSelect = (field, label, masterKey, required = false) => (
        <FormControl size="small" className="W-100" error={!!errors[field]}>
            <InputLabel id={`lbl-${field}`}>{label}{required && <span className="Mandatory-text"> *</span>}</InputLabel>
            <Select
                labelId={`lbl-${field}`}
                label={`${label}${required ? ' *' : ''}`}
                value={form[field]}
                onChange={handleChange(field)}
                disabled={isReadOnly}
            >
                <MenuItem value=""><em>— Select —</em></MenuItem>
                {getMasterOptions(masterKey).map(opt => (
                    <MenuItem key={opt.id} value={opt.id}>{opt.name ?? opt.label}</MenuItem>
                ))}
            </Select>
            {errors[field] && <span style={{ color: '#d32f2f', fontSize: 11 }}>{errors[field]}</span>}
        </FormControl>
    );

    const renderText = (field, label, required = false, extraProps = {}) => (
        <FormControl className="W-100">
            <TextField
                label={<>{label}{required && <span className="Mandatory-text"> *</span>}</>}
                size="small"
                variant="outlined"
                value={form[field]}
                onChange={handleChange(field)}
                disabled={isReadOnly}
                error={!!errors[field]}
                helperText={errors[field] ?? ''}
                {...extraProps}
            />
        </FormControl>
    );

    // ─────────────────────────────────────────────────────────────────────────
    //  Render
    // ─────────────────────────────────────────────────────────────────────────
    return (
        <div className="right-content">
            {/* Breadcrumb */}
            <div className="breadcrumb flat" style={{ marginBottom: 0 }}>
                <Link to="#">Home</Link>
                <Link to="#">Master Setup</Link>
                <Link to="#" className="active">Doctor Master</Link>
            </div>

            {/* Loading overlay */}
            <Backdrop open={isLoadingForm || isSaving} sx={{ zIndex: 9999, color: '#fff' }}>
                <CircularProgress color="inherit" />
            </Backdrop>

            {/* Toast */}
            <CommonToast toastState={toastState} onClose={handleToastClose} />

            {/* ── Top Toolbar ───────────────────────────────────────────────── */}
            <div className="card shadow border-0" style={{ marginTop: 10 }}>
                <div className="row align-items-center" style={{ padding: '6px 10px' }}>
                    <div className="col-sm-6">
                        <h3 className="hd" style={{ margin: 0 }}>Doctor Master</h3>
                    </div>
                    <div className="col-sm-6 d-flex justify-content-end gap-1 flex-wrap">
                        <Button size="small" variant="outlined" color="primary" startIcon={<FiUserPlus />} onClick={handleNew}>
                            New
                        </Button>
                        {!isReadOnly && (
                            <Button size="small" variant="contained" color="success" startIcon={<BiSolidSave />} onClick={handleSave} disabled={isSaving}>
                                {mode === 'EDIT' ? 'Update' : 'Save'}
                            </Button>
                        )}
                        {mode === 'VIEW' && selectedDoctorId && (
                            <Button size="small" variant="contained" color="warning" startIcon={<GrEdit />} onClick={() => setMode('EDIT')}>
                                Edit
                            </Button>
                        )}
                        {selectedDoctorId && (
                            <Button size="small" variant="outlined" color="error" startIcon={<MdDeleteOutline />}
                                onClick={() => handleDelete(selectedDoctorId, form.doctorName)}>
                                Deactivate
                            </Button>
                        )}
                        <Button size="small" variant="outlined" color="secondary" startIcon={<AiOutlineClear />} onClick={handleClear}>
                            Clear
                        </Button>
                        <Button size="small" variant="outlined" color="info" startIcon={<MdOutlineFileDownload />} onClick={handleExport}>
                            Export
                        </Button>
                    </div>
                </div>
                <Divider style={{ border: '1px solid #ddd' }} />

                {/* ── Main Form: 3-column layout ─────────────────────────── */}
                <div className="row" style={{ padding: '10px 10px 0px 10px' }}>

                    {/* ══ LEFT COLUMN: Doctor Details ══════════════════════ */}
                    <div className="col-lg-4 col-md-12">
                        <div style={sectionStyle}>
                            <div style={sectionHeaderStyle}>Doctor Details</div>
                            <div className="row g-2 p-2">

                                {/* Doctor Code */}
                                <div className="col-sm-4">
                                    <FormControl className="W-100">
                                        <TextField
                                            label="Doctor Code"
                                            size="small"
                                            value={form.doctorCode}
                                            disabled
                                            placeholder="Auto-generated"
                                            InputProps={{ style: { backgroundColor: '#f5f5f5' } }}
                                        />
                                    </FormControl>
                                </div>

                                {/* Doctor Name */}
                                <div className="col-sm-8">
                                    {renderText('doctorName', 'Doctor Name', true)}
                                </div>

                                {/* Gender */}
                                <div className="col-sm-6">
                                    <FormControl size="small" className="W-100" error={!!errors.gender}>
                                        <InputLabel id="lbl-gender">Gender <span className="Mandatory-text">*</span></InputLabel>
                                        <Select labelId="lbl-gender" label="Gender *" value={form.gender} onChange={handleChange('gender')} disabled={isReadOnly}>
                                            <MenuItem value=""><em>— Select —</em></MenuItem>
                                            <MenuItem value="Male">Male</MenuItem>
                                            <MenuItem value="Female">Female</MenuItem>
                                            <MenuItem value="Others">Others</MenuItem>
                                        </Select>
                                        {errors.gender && <span style={{ color: '#d32f2f', fontSize: 11 }}>{errors.gender}</span>}
                                    </FormControl>
                                </div>

                                {/* Status */}
                                <div className="col-sm-6">
                                    <FormControl size="small" className="W-100">
                                        <InputLabel id="lbl-status">Status <span className="Mandatory-text">*</span></InputLabel>
                                        <Select labelId="lbl-status" label="Status *" value={form.status} onChange={handleChange('status')} disabled={isReadOnly}>
                                            <MenuItem value="Active">Active</MenuItem>
                                            <MenuItem value="Inactive">Inactive</MenuItem>
                                        </Select>
                                    </FormControl>
                                </div>

                                {/* Specialty */}
                                <div className="col-sm-6">
                                    {renderSelect('specialtyId', 'Specialty', 'specialty', true)}
                                </div>

                                {/* Department */}
                                <div className="col-sm-6">
                                    {renderSelect('departmentId', 'Department', 'department', true)}
                                </div>

                                {/* Designation */}
                                <div className="col-sm-6">
                                    {renderSelect('designationId', 'Designation', 'designation')}
                                </div>

                                {/* Category */}
                                <div className="col-sm-6">
                                    {renderSelect('categoryId', 'Category', 'category')}
                                </div>

                                {/* Service flags */}
                                <div className="col-sm-12">
                                    <div style={{ border: '1px solid #e0e0e0', borderRadius: 4, padding: '4px 10px' }}>
                                        <span style={{ fontSize: 11, color: '#555', marginRight: 6 }}>Services<span className="Mandatory-text"> *</span>:</span>
                                        <FormControlLabel control={<Checkbox size="small" checked={form.isOP} onChange={handleChange('isOP')} disabled={isReadOnly} />} label={<span style={{ fontSize: 12 }}>OP</span>} />
                                        <FormControlLabel control={<Checkbox size="small" checked={form.isIP} onChange={handleChange('isIP')} disabled={isReadOnly} />} label={<span style={{ fontSize: 12 }}>IP</span>} />
                                        <FormControlLabel control={<Checkbox size="small" checked={form.isEmergency} onChange={handleChange('isEmergency')} disabled={isReadOnly} />} label={<span style={{ fontSize: 12 }}>Emergency</span>} />
                                        <FormControlLabel control={<Checkbox size="small" checked={form.isPanelDoctor} onChange={handleChange('isPanelDoctor')} disabled={isReadOnly} />} label={<span style={{ fontSize: 12 }}>Panel Dr.</span>} />
                                        {errors.serviceFlags && <div style={{ color: '#d32f2f', fontSize: 11 }}>{errors.serviceFlags}</div>}
                                    </div>
                                </div>

                                {/* Registration No */}
                                <div className="col-sm-6">
                                    {renderText('registrationNo', 'Reg. No.', true)}
                                </div>

                                {/* Registration Council */}
                                <div className="col-sm-6">
                                    {renderSelect('registrationCouncilId', 'Reg. Council', 'registrationCouncil', true)}
                                </div>

                                {/* Registration Valid Till */}
                                <div className="col-sm-6">
                                    <LocalizationProvider dateAdapter={AdapterDayjs}>
                                        <DatePicker
                                            label="Reg. Valid Till"
                                            value={form.registrationValidTill}
                                            onChange={handleDateChange('registrationValidTill')}
                                            disabled={isReadOnly}
                                            slotProps={{ textField: { size: 'small', className: 'W-100' } }}
                                        />
                                    </LocalizationProvider>
                                </div>

                                {/* Mobile */}
                                <div className="col-sm-6">
                                    {renderText('mobile', 'Mobile No.', true, { inputProps: { maxLength: 10 } })}
                                </div>

                                {/* Email */}
                                <div className="col-sm-6">
                                    {renderText('email', 'Email', false, { type: 'email' })}
                                </div>

                                {/* Landline */}
                                <div className="col-sm-6">
                                    {renderText('landline', 'Landline No.')}
                                </div>

                                {/* Consultation Room */}
                                <div className="col-sm-6">
                                    {renderSelect('consultationRoomId', 'Consultation Room', 'consultationRoom')}
                                </div>

                                {/* Reporting To */}
                                <div className="col-sm-12">
                                    <FormControl size="small" className="W-100">
                                        <InputLabel id="lbl-reportingTo">Reporting To</InputLabel>
                                        <Select labelId="lbl-reportingTo" label="Reporting To" value={form.reportingToId} onChange={handleChange('reportingToId')} disabled={isReadOnly}>
                                            <MenuItem value=""><em>— None —</em></MenuItem>
                                            {getMasterOptions('reportingDoctor')
                                                .filter(d => String(d.id) !== String(selectedDoctorId))
                                                .map(d => (
                                                    <MenuItem key={d.id} value={d.id}>{d.name}</MenuItem>
                                                ))}
                                        </Select>
                                    </FormControl>
                                </div>

                            </div>
                        </div>
                    </div>

                    {/* ══ MIDDLE COLUMN: Charges + Daily Timings ═══════════ */}
                    <div className="col-lg-4 col-md-12">

                        {/* Consultation Charges */}
                        <div style={sectionStyle}>
                            <div style={sectionHeaderStyle}>Consultation Charges</div>
                            <div className="row g-2 p-2">
                                <div className="col-sm-6">
                                    {renderText('opCharge', 'OP Charge (₹)', false, {
                                        type: 'number', inputProps: { min: 0, step: 0.01 },
                                        disabled: isReadOnly || !form.isOP,
                                        sx: { '& .MuiInputBase-root': { backgroundColor: !form.isOP ? '#f5f5f5' : 'inherit' } }
                                    })}
                                </div>
                                <div className="col-sm-6">
                                    {renderText('ipCharge', 'IP Charge (₹)', false, {
                                        type: 'number', inputProps: { min: 0, step: 0.01 },
                                        disabled: isReadOnly || !form.isIP,
                                        sx: { '& .MuiInputBase-root': { backgroundColor: !form.isIP ? '#f5f5f5' : 'inherit' } }
                                    })}
                                </div>
                                <div className="col-sm-6">
                                    {renderText('emergencyCharge', 'Emergency Charge (₹)', false, {
                                        type: 'number', inputProps: { min: 0, step: 0.01 },
                                        disabled: isReadOnly || !form.isEmergency,
                                        sx: { '& .MuiInputBase-root': { backgroundColor: !form.isEmergency ? '#f5f5f5' : 'inherit' } }
                                    })}
                                </div>
                                <div className="col-sm-6">
                                    {renderText('opValidityDays', 'OP Validity (Days)', false, {
                                        type: 'number', inputProps: { min: 0, max: 365 }
                                    })}
                                </div>
                            </div>
                        </div>

                        {/* Daily Timings */}
                        <div style={{ ...sectionStyle, marginTop: 10 }}>
                            <div style={{ ...sectionHeaderStyle, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <span>Daily Timings</span>
                                {!isReadOnly && (
                                    <Button size="small" variant="text" startIcon={<IoMdAdd />} onClick={addScheduleRow}
                                        sx={{ fontSize: 11, padding: '0 6px', minHeight: 24 }}>
                                        Add Slot
                                    </Button>
                                )}
                            </div>
                            <div style={{ padding: '6px 8px' }}>
                                {errors.schedule && <div style={{ color: '#d32f2f', fontSize: 11, marginBottom: 4 }}>{errors.schedule}</div>}
                                {scheduleRows.length === 0 && (
                                    <p style={{ fontSize: 11, color: '#999', textAlign: 'center', margin: '12px 0' }}>
                                        No time slots added. Click "Add Slot" to begin.
                                    </p>
                                )}
                                {scheduleRows.map((row, idx) => (
                                    <div key={row._key ?? idx} className="row g-1 align-items-center" style={{ marginBottom: 6 }}>
                                        {/* Day */}
                                        <div className="col-3">
                                            <FormControl size="small" className="W-100">
                                                <InputLabel id={`day-lbl-${idx}`} sx={{ fontSize: 11 }}>Day</InputLabel>
                                                <Select
                                                    labelId={`day-lbl-${idx}`}
                                                    label="Day"
                                                    value={row.dayOfWeek}
                                                    onChange={e => updateScheduleRow(idx, 'dayOfWeek', e.target.value)}
                                                    disabled={isReadOnly}
                                                    sx={{ fontSize: 11 }}
                                                >
                                                    <MenuItem value=""><em>—</em></MenuItem>
                                                    {DAYS_OF_WEEK.map(d => (
                                                        <MenuItem key={d.value} value={d.value}>{d.short}</MenuItem>
                                                    ))}
                                                </Select>
                                            </FormControl>
                                        </div>
                                        {/* Closed toggle */}
                                        <div className="col-2" style={{ textAlign: 'center' }}>
                                            <Tooltip title="Mark as closed">
                                                <Checkbox
                                                    size="small"
                                                    checked={row.isClosed}
                                                    onChange={e => updateScheduleRow(idx, 'isClosed', e.target.checked)}
                                                    disabled={isReadOnly}
                                                    title="Closed"
                                                />
                                            </Tooltip>
                                        </div>
                                        {row.isClosed ? (
                                            <div className="col-5">
                                                <Chip label="Not Available" size="small" color="default" sx={{ fontSize: 10 }} />
                                            </div>
                                        ) : (
                                            <>
                                                {/* From */}
                                                <div className="col-3">
                                                    <TextField
                                                        size="small"
                                                        type="time"
                                                        label="From"
                                                        value={row.startTime}
                                                        onChange={e => updateScheduleRow(idx, 'startTime', e.target.value)}
                                                        disabled={isReadOnly}
                                                        InputLabelProps={{ shrink: true }}
                                                        sx={{ '& input': { fontSize: 11 }, '& label': { fontSize: 11 } }}
                                                        className="W-100"
                                                    />
                                                </div>
                                                {/* To */}
                                                <div className="col-3">
                                                    <TextField
                                                        size="small"
                                                        type="time"
                                                        label="To"
                                                        value={row.endTime}
                                                        onChange={e => updateScheduleRow(idx, 'endTime', e.target.value)}
                                                        disabled={isReadOnly}
                                                        InputLabelProps={{ shrink: true }}
                                                        sx={{ '& input': { fontSize: 11 }, '& label': { fontSize: 11 } }}
                                                        className="W-100"
                                                    />
                                                </div>
                                            </>
                                        )}
                                        {/* Remove */}
                                        {!isReadOnly && (
                                            <div className="col-1" style={{ textAlign: 'center' }}>
                                                <IconButton size="small" color="error" onClick={() => removeScheduleRow(idx)}>
                                                    <MdOutlineCancel size={14} />
                                                </IconButton>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* ══ RIGHT COLUMN: Photo + Address + Quick Info ═══════ */}
                    <div className="col-lg-4 col-md-12">

                        {/* Doctor Photo */}
                        <div style={sectionStyle}>
                            <div style={sectionHeaderStyle}>Doctor Photo</div>
                            <div style={{ padding: 10, textAlign: 'center' }}>
                                <div style={photoBoxStyle}>
                                    {photoPreview ? (
                                        <img src={photoPreview} alt="Doctor" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 6 }} />
                                    ) : (
                                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#aaa' }}>
                                            <FaCamera size={30} />
                                            <span style={{ fontSize: 11, marginTop: 6 }}>No Photo</span>
                                        </div>
                                    )}
                                </div>
                                {!isReadOnly && (
                                    <div style={{ marginTop: 8, display: 'flex', gap: 6, justifyContent: 'center' }}>
                                        <Button size="small" variant="outlined" component="label" startIcon={<FaCamera />} sx={{ fontSize: 11 }}>
                                            Upload
                                            <input hidden type="file" accept="image/jpeg,image/png" onChange={handlePhotoChange} ref={photoInputRef} />
                                        </Button>
                                        {photoPreview && (
                                            <Button size="small" variant="outlined" color="error" onClick={handleRemovePhoto} sx={{ fontSize: 11 }}>
                                                Remove
                                            </Button>
                                        )}
                                    </div>
                                )}
                                <p style={{ fontSize: 10, color: '#999', marginTop: 4 }}>JPG/PNG, max 1 MB</p>
                            </div>
                        </div>

                        {/* Doctor Address */}
                        <div style={{ ...sectionStyle, marginTop: 10 }}>
                            <div style={sectionHeaderStyle}>Doctor Address</div>
                            <div className="row g-2 p-2">
                                <div className="col-sm-12">
                                    {renderText('addressLine1', 'Address Line 1', false, { inputProps: { maxLength: 200 } })}
                                </div>
                                <div className="col-sm-12">
                                    {renderText('addressLine2', 'Address Line 2', false, { inputProps: { maxLength: 200 } })}
                                </div>
                                <div className="col-sm-6">
                                    {renderText('city', 'City')}
                                </div>
                                <div className="col-sm-6">
                                    {renderSelect('stateId', 'State', 'state')}
                                </div>
                                <div className="col-sm-6">
                                    {renderText('pincode', 'Pincode', false, { inputProps: { maxLength: 6 } })}
                                </div>
                                <div className="col-sm-12">
                                    {renderText('remarks', 'Remarks', false, {
                                        multiline: true, rows: 2, inputProps: { maxLength: 1000 }
                                    })}
                                </div>
                            </div>
                        </div>

                        {/* Quick Information */}
                        <div style={{ ...sectionStyle, marginTop: 10 }}>
                            <div style={sectionHeaderStyle}>
                                <TbReportSearch style={{ marginRight: 5, verticalAlign: 'middle' }} />
                                Quick Information
                            </div>
                            <div style={{ padding: '8px 12px' }}>
                                {!selectedDoctorId ? (
                                    <p style={{ fontSize: 11, color: '#999', margin: 0 }}>Select a doctor to view quick info.</p>
                                ) : (
                                    <table style={{ width: '100%', fontSize: 12, borderCollapse: 'collapse' }}>
                                        <tbody>
                                            <QuickInfoRow label="Status">
                                                <Chip
                                                    label={quickInfo?.status ?? form.status ?? '-'}
                                                    size="small"
                                                    color={quickInfo?.status === 'Active' || form.status === 'Active' ? 'success' : 'default'}
                                                    variant="outlined"
                                                    sx={{ fontSize: 10 }}
                                                />
                                            </QuickInfoRow>
                                            <QuickInfoRow label="Total OP Consult.">{quickInfo?.totalOPConsultations ?? 0}</QuickInfoRow>
                                            <QuickInfoRow label="Total IP Consult.">{quickInfo?.totalIPConsultations ?? 0}</QuickInfoRow>
                                            <QuickInfoRow label="Last Consultation">
                                                {quickInfo?.lastConsultationDate
                                                    ? dayjs(quickInfo.lastConsultationDate).format('DD/MM/YYYY')
                                                    : <span style={{ color: '#999' }}>Not available</span>}
                                            </QuickInfoRow>
                                            <QuickInfoRow label="No. of Reviews">{quickInfo?.noOfReviews ?? 0}</QuickInfoRow>
                                            <QuickInfoRow label="Avg. Rating">
                                                <StarRating value={quickInfo?.avgRating ?? 0} />
                                                <span style={{ fontSize: 11, marginLeft: 4, color: '#666' }}>
                                                    ({quickInfo?.avgRating != null ? Number(quickInfo.avgRating).toFixed(1) : '0.0'})
                                                </span>
                                            </QuickInfoRow>
                                        </tbody>
                                    </table>
                                )}
                            </div>
                        </div>

                    </div>
                </div>
            </div>

            {/* ── Doctor List ──────────────────────────────────────────────── */}
            <div className="card shadow border-0" style={{ marginTop: 10 }}>
                <div className="row align-items-center" style={{ padding: '6px 10px' }}>
                    <div className="col-sm-4">
                        <h3 className="hd" style={{ margin: 0 }}>Doctor List</h3>
                    </div>
                    <div className="col-sm-8 d-flex gap-2 flex-wrap justify-content-end">
                        <FormControl size="small" sx={{ minWidth: 130 }}>
                            <InputLabel id="lbl-fspec">Specialty</InputLabel>
                            <Select labelId="lbl-fspec" label="Specialty" value={filterSpecialty} onChange={e => { setFilterSpecialty(e.target.value); setPage(1); }}>
                                <MenuItem value=""><em>All</em></MenuItem>
                                {getMasterOptions('specialty').map(o => <MenuItem key={o.id} value={o.id}>{o.name}</MenuItem>)}
                            </Select>
                        </FormControl>
                        <FormControl size="small" sx={{ minWidth: 130 }}>
                            <InputLabel id="lbl-fdept">Department</InputLabel>
                            <Select labelId="lbl-fdept" label="Department" value={filterDepartment} onChange={e => { setFilterDepartment(e.target.value); setPage(1); }}>
                                <MenuItem value=""><em>All</em></MenuItem>
                                {getMasterOptions('department').map(o => <MenuItem key={o.id} value={o.id}>{o.name}</MenuItem>)}
                            </Select>
                        </FormControl>
                        <FormControl size="small" sx={{ minWidth: 110 }}>
                            <InputLabel id="lbl-fstat">Status</InputLabel>
                            <Select labelId="lbl-fstat" label="Status" value={filterStatus} onChange={e => { setFilterStatus(e.target.value); setPage(1); }}>
                                <MenuItem value=""><em>All</em></MenuItem>
                                <MenuItem value="Active">Active</MenuItem>
                                <MenuItem value="Inactive">Inactive</MenuItem>
                            </Select>
                        </FormControl>
                        <TextField
                            size="small"
                            label="Search"
                            placeholder="Code / Name / Mobile"
                            value={searchText}
                            onChange={e => { setSearchText(e.target.value); setPage(1); }}
                            sx={{ minWidth: 180 }}
                        />
                    </div>
                </div>
                <Divider style={{ border: '1px solid #ddd' }} />
                <div style={{ padding: 10 }}>
                    <div style={{ width: '100%', height: 400 }}>
                        <DataGrid
                            rows={doctors}
                            columns={columns}
                            rowCount={totalCount}
                            loading={isGridLoading}
                            paginationMode="server"
                            paginationModel={{ page: page - 1, pageSize }}
                            onPaginationModelChange={model => { setPage(model.page + 1); setPageSize(model.pageSize); }}
                            pageSizeOptions={[10, 25, 50]}
                            disableRowSelectionOnClick
                            getRowId={row => row.id}
                            sx={{ '& .MuiDataGrid-columnHeaderTitle': { fontSize: 12, fontWeight: 700, textTransform: 'uppercase' } }}
                        />
                    </div>
                </div>
            </div>

            {/* ── Clear Confirmation Dialog ────────────────────────────────── */}
            <Dialog open={clearDialogOpen} onClose={() => setClearDialogOpen(false)}>
                <DialogTitle>Discard Changes?</DialogTitle>
                <DialogContent>
                    <DialogContentText>You have unsaved changes. Are you sure you want to clear the form?</DialogContentText>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setClearDialogOpen(false)} size="small">Cancel</Button>
                    <Button onClick={confirmClear} size="small" color="error" variant="contained">Clear</Button>
                </DialogActions>
            </Dialog>

            {/* ── Delete / Deactivate Confirmation Dialog ─────────────────── */}
            <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)} fullWidth maxWidth="xs">
                <DialogTitle>Deactivate Doctor</DialogTitle>
                <DialogContent>
                    <DialogContentText sx={{ mb: 2 }}>
                        Deactivate <strong>{doctorToDelete?.name}</strong>? Historical records will remain intact.
                    </DialogContentText>
                    <TextField
                        label="Reason *"
                        size="small"
                        fullWidth
                        multiline
                        rows={2}
                        value={deleteReason}
                        onChange={e => setDeleteReason(e.target.value)}
                        placeholder="Enter reason for deactivation"
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setDeleteDialogOpen(false)} size="small">Cancel</Button>
                    <Button onClick={confirmDelete} size="small" color="error" variant="contained" disabled={isSaving}>
                        {isSaving ? <CircularProgress size={16} /> : 'Deactivate'}
                    </Button>
                </DialogActions>
            </Dialog>
        </div>
    );
};

// ─── Small helpers ────────────────────────────────────────────────────────────

const QuickInfoRow = ({ label, children }) => (
    <tr>
        <td style={{ padding: '3px 0', fontWeight: 600, color: '#555', width: '55%', verticalAlign: 'middle' }}>{label}</td>
        <td style={{ padding: '3px 0', verticalAlign: 'middle' }}>: {children}</td>
    </tr>
);

// ─── Inline styles ────────────────────────────────────────────────────────────

const sectionStyle = {
    border: '1px solid #e0e0e0',
    borderRadius: 6,
    overflow: 'hidden',
};

const sectionHeaderStyle = {
    background: '#3b5998',
    color: '#fff',
    padding: '5px 10px',
    fontSize: 12,
    fontWeight: 700,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
};

const photoBoxStyle = {
    width: 120,
    height: 140,
    margin: '0 auto',
    border: '2px dashed #ccc',
    borderRadius: 6,
    overflow: 'hidden',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fafafa',
};

export default Doctors;
