import { Link } from "react-router-dom";
import { useEffect, useState, useRef } from "react";
import TextField from '@mui/material/TextField';
import FormControl from '@mui/material/FormControl';
import MenuItem from '@mui/material/MenuItem';
import InputLabel from '@mui/material/InputLabel';
import Select from '@mui/material/Select';
import { BsArrowsFullscreen } from "react-icons/bs";
import Modal from '@mui/material/Modal';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { FaRegWindowClose } from "react-icons/fa";
import { Divider } from '@mui/material';
import Button from '@mui/material/Button';
import { DemoContainer } from '@mui/x-date-pickers/internals/demo';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import Autocomplete from '@mui/material/Autocomplete';
import { FaBed, FaSquareFull } from 'react-icons/fa';
import axios from "axios";
import dayjs from "dayjs";
import Backdrop from '@mui/material/Backdrop';
import CircularProgress from '@mui/material/CircularProgress';
import LinearProgress from '@mui/material/LinearProgress';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';
import { jsPDF } from "jspdf";


const normalizeGeneratedIpNo = (value) => {
    if (!value || !/[YN]/i.test(value)) {
        return value || '';
    }

    const normalized = value.replace(/(N+)\d+$/i, '$1');
    const finalSequenceMatch = normalized.match(/N+$/i);
    const prefixMatch = normalized.match(/^(.*?)(YYYY|YY)/i);
    const yearMatches = normalized.match(/YYYY|YY/gi);

    if (!finalSequenceMatch || !prefixMatch || !yearMatches?.length) {
        return value;
    }

    const now = new Date();
    const year = String(now.getFullYear());
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const prefix = prefixMatch[1];
    const yearToken = yearMatches[yearMatches.length - 1];
    const formattedYear = yearToken.length === 4 ? year : year.slice(-2);
    const finalSequenceStart = normalized.length - finalSequenceMatch[0].length;
    const beforeFinalSequence = normalized.slice(0, finalSequenceStart);
    const sequence = '1'.padStart(finalSequenceMatch[0].length, '0');
    const hasDayToken = /DD/i.test(beforeFinalSequence);
    const hasMonthToken = /MM/i.test(beforeFinalSequence) || /(YYYY|YY)\d{2}/i.test(beforeFinalSequence);

    if (hasDayToken) {
        return `${prefix}${formattedYear}${month}${day}${sequence}`;
    }

    if (hasMonthToken) {
        return `${prefix}${formattedYear}${month}${sequence}`;
    }

    return `${prefix}${formattedYear}${sequence}`;
};

const IPCreate = () => {

    const CallOffstyle = {
        position: 'absolute',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        width: 500,
        height: '320px !important',
        bgcolor: 'background.paper',
        border: '1px solid #ddd',
        boxShadow: 24,
        p: 2,
    };

    const Packagestyle = {
        position: 'absolute',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        width: 650,
        height: '390px !important',
        bgcolor: 'background.paper',
        border: '1px solid #ddd',
        boxShadow: 24,
        p: 2,
    };

    const Empstyle = {
        position: 'absolute',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        width: 500,
        height: '510px !important',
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
        width: 900,
        height: '490px !important',
        bgcolor: 'background.paper',
        border: '1px solid #ddd',
        boxShadow: 24,
        p: 2,
    };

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
    const handleOpen1 = async () => {
        setCallOffIpNo('');
        setCallOffPatientName('');
        setSelectCallOffCurrentType('');
        setSelectCallOffPresentType('');
        setCallOffReason('');
        try {
            const response = await axios.get('/api/IPRegistration/CallOffPatients');
            setCallOffPatientOptions((response.data || []).map((x) => ({
                ...x,
                label: `${x.ipNo || x.IPNo || ''} - ${x.patientName || x.PatientName || ''}`,
                IPNo: x.ipNo || x.IPNo || '',
                PatientName: x.patientName || x.PatientName || '',
                CallOff: x.callOff || x.CallOff || ''
            })));
        } catch (error) {
            showSaveMessage(error.response?.data?.message || 'Unable to load IP patients.', 'error');
        }
        setOpen1(true);
    };
    const handleClose1 = () => setOpen1(false);

    const [open2, setOpen2] = useState(false);
    const [openCancelDialog, setOpenCancelDialog] = useState(false);
    const handleOpenCancelDialog = async () => {
        setCancelIpNo('');
        setCancelReason('');
        setCancelPatientOptions([]);
        try {
            const response = await axios.get('/api/IPRegistration/CancelPatients');
            setCancelPatientOptions((response.data || []).map((x) => {
                const ipValue = x.ipNo || x.IPNo || '';
                const phoneValue = x.phoneNo || x.PhoneNo || '';
                const patientValue = x.patientName || x.PatientName || '';

                return {
                    ...x,
                    label: `${ipValue}${phoneValue ? `, ${phoneValue}` : ''}${patientValue ? `, ${patientValue}` : ''}`,
                    IPNo: ipValue,
                    PhoneNo: phoneValue,
                    PatientName: patientValue
                };
            }));
        } catch (error) {
            showSaveMessage(error.response?.data?.message || 'Unable to load IP patients.', 'error');
        }
        setOpenCancelDialog(true);
    };
    const handleCloseCancelDialog = () => setOpenCancelDialog(false);
    const handleClose2 = () => setOpen2(false);

    const [open3, setOpen3] = useState(false);
    const handleOpen3 = () => setOpen3(true);
    const handleClose3 = () => setOpen3(false);

    const [open4, setOpen4] = useState(false);
    const handleOpen4 = () => setOpen4(true);
    const handleClose4 = () => setOpen4(false);
    const [caseType, setCaseType] = useState("Non-MLC");
    const [mlcNo, setMlcNo] = useState("");
    const [callOffIpNo, setCallOffIpNo] = useState("");
    const [callOffPatientName, setCallOffPatientName] = useState("");
    const [callOffReason, setCallOffReason] = useState("");
    const [callOffPatientOptions, setCallOffPatientOptions] = useState([]);
    const [cancelIpNo, setCancelIpNo] = useState("");
    const [cancelReason, setCancelReason] = useState("");
    const [cancelPatientOptions, setCancelPatientOptions] = useState([]);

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

    const [SelectAdmissionType, setSelectAdmissionType] = useState('');
    const [AdmissionTypeList, setAdmissionTypeList] = useState([]);
    const [GuardianRelationList, setGuardianRelationList] = useState([]);
    const [ConsultantList, setConsultantList] = useState([]);
    const [UMRList, setUMRList] = useState([]);
    const [SelectUMR, setSelectUMR] = useState(null);
    const [patientDetails, setPatientDetails] = useState({});
    const [hospitalInfo, setHospitalInfo] = useState({ name: '', address: '' });
    const [isMastersLoading, setIsMastersLoading] = useState(true);
    const [mastersProgress, setMastersProgress] = useState(0);
    const [mastersProgressMessage, setMastersProgressMessage] = useState('Starting master data load...');
    const [initialLoadError, setInitialLoadError] = useState('');
    const [saveMessage, setSaveMessage] = useState('');
    const [saveSeverity, setSaveSeverity] = useState('success');
    const [isSaving, setIsSaving] = useState(false);
    const [isIpSaved, setIsIpSaved] = useState(false);
    const [clearAfterMessage, setClearAfterMessage] = useState(false);
    const [openCaseSheet, setOpenCaseSheet] = useState(false);
    const [caseSheetPdfUrl, setCaseSheetPdfUrl] = useState('');
    const [hasFetchedPatient, setHasFetchedPatient] = useState(false);
    const pendingSequenceWarningRef = useRef('');
    const [pkgFlag, setPkgFlag] = useState('No');
    const [ipNo, setIpNo] = useState('');
    const [opNo, setOpNo] = useState('');
    const [admissionDate] = useState(dayjs());
    const [admissionTime] = useState(dayjs().format('HH:mm'));
    const [SelectAttendentType, setSelectAttendentType] = useState('');
    const [SelectCallOffPresentType, setSelectCallOffPresentType] = useState('');
    const [SelectCallOffCurrentType, setSelectCallOffCurrentType] = useState('');
    const [SelectConsultantOneType, setSelectConsultantOneType] = useState('');
    const [SelectConsultantTwoType, setSelectConsultantTwoType] = useState('');
    const [consultantCount, setConsultantCount] = useState(2);
    const [additionalConsultants, setAdditionalConsultants] = useState([
        { consultant: '', department: '' },
        { consultant: '', department: '' },
        { consultant: '', department: '' }
    ]);
    const [SelectDepartmentType, setSelectDepartmentType] = useState('');
    const [packageDepartmentCode, setPackageDepartmentCode] = useState('');
    const [SelectDepartmentTwoType, setSelectDepartmentTwoType] = useState('');
    const [SelectWardType, setSelectWardType] = useState('');
    const [WardList, setWardList] = useState([]);
    const [BedList, setBedList] = useState([]);
    const [SelectedBedCode, setSelectedBedCode] = useState('');
    const [wardType, setWardType] = useState('');
    const [bedNo, setBedNo] = useState('');
    const [floorType, setFloorType] = useState('');
    const [SelectWardCategoryType, setSelectWardCategoryType] = useState('');
    const [CompanyList, setCompanyList] = useState([]);
    const [SelectCompanyType, setSelectCompanyType] = useState('');
    const [SelectCompanyCategoryType, setSelectCompanyCategoryType] = useState('');
    const [SelectInsuranceCompanyType, setSelectInsuranceCompanyType] = useState('');
    const [billType, setBillType] = useState('');
    const [packageOptions, setPackageOptions] = useState([]);
    const [selectedPackageCode, setSelectedPackageCode] = useState('');
    const [packageServiceCode, setPackageServiceCode] = useState('');
    const [packageCategory, setPackageCategory] = useState('');
    const [packageAmount, setPackageAmount] = useState('');
    const [formExtras, setFormExtras] = useState({
        claimNo: '',
        attenderName: '',
        dischargeStatus: '',
        dischargeDate: '',
        insuranceCompany: '',
        employeeCode: '',
        policyNo: '',
        employeeName: '',
        employeeDesignation: '',
        relativeName: '',
        relationship: '',
        estimatedAmount: '',
        medicalCardNo: '',
        referralNo: '',
        packageFrom: null,
        packageTo: null,
        packageHospAmount: '',
        packageLabAmount: '',
        packagePhaAmount: ''
    });

    const setExtraValue = (key, value) => {
        setFormExtras((current) => ({ ...current, [key]: value }));
    };

    const getValue = (...keys) => {
        for (const key of keys) {
            const value = patientDetails?.[key];
            if (value !== undefined && value !== null && value !== '') {
                return value;
            }
        }

        return '';
    };

    const admissionOptionValue = (option) => option?.code || option?.Code || option?.name || option?.Name || '';

    const getConsultantOptions = (selectedCode) => {
        if (!selectedCode || ConsultantList.some((x) => String(x.code || x.Code) === String(selectedCode))) {
            return ConsultantList;
        }

        return [...ConsultantList, { code: selectedCode, name: selectedCode }];
    };

    const getMasterName = (list, selectedCode) => {
        if (!selectedCode) return '';
        const selected = list.find((x) => String(x.code || x.Code || x.id || x.Id || x.name || x.Name) === String(selectedCode));
        return selected?.name || selected?.Name || selected?.label || selected?.Label || selectedCode;
    };

    const getCompanyValue = (value) => {
        if (value === undefined || value === null || value === '') return '';
        const text = String(value).trim().toLowerCase();
        const company = CompanyList.find((x) =>
            String(x.code || x.Code || '').trim().toLowerCase() === text ||
            String(x.name || x.Name || '').trim().toLowerCase() === text ||
            String(x.id || x.Id || '').trim().toLowerCase() === text
        );

        return company?.code || company?.Code || value;
    };

    const getBillTypeFromIpCrf = (value) => {
        const code = String(value || '').trim().toUpperCase();

        if (code === 'C') return 'Cash';
        if (code === 'R') return 'Credit';

        return '';
    };

    const handleCompanyChange = (event) => {
        const value = event.target.value;
        const company = CompanyList.find((x) => String(x.code || x.Code) === String(value));
        setSelectCompanyType(value);
        setSelectCompanyCategoryType(company?.category || company?.Category || '');
        setBillType(getBillTypeFromIpCrf(company?.ipcrf || company?.IPCRF || company?.ip_crf || company?.IP_CRF));
    };

    const setCompanySelection = (value) => {
        const selectedValue = getCompanyValue(value);
        const company = CompanyList.find((x) => String(x.code || x.Code) === String(selectedValue));

        setSelectCompanyType(selectedValue);
        setSelectCompanyCategoryType(company?.category || company?.Category || '');
        setBillType(getBillTypeFromIpCrf(company?.ipcrf || company?.IPCRF || company?.ip_crf || company?.IP_CRF));
    };

    const formatCaseSheetDate = (value) => {
        if (!value) return '';
        const parsed = dayjs(value);
        return parsed.isValid() ? parsed.format('DD/MM/YYYY') : String(value);
    };

    const handleCloseCaseSheet = () => setOpenCaseSheet(false);

    useEffect(() => {
        return () => {
            if (caseSheetPdfUrl) {
                URL.revokeObjectURL(caseSheetPdfUrl);
            }
        };
    }, [caseSheetPdfUrl]);

    useEffect(() => {
        const loadIpCreateData = async () => {
            const requestId = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
            const progressTimer = setInterval(() => {
                axios.get(`/api/IPRegistration/MastersProgress/${encodeURIComponent(requestId)}`)
                    .then((response) => {
                        const progress = response.data || {};
                        setMastersProgress(progress.percentage ?? progress.Percentage ?? 0);
                        setMastersProgressMessage(progress.message || progress.Message || 'Loading master data...');
                        if ((progress.status || progress.Status) === 'Failed') {
                            setInitialLoadError(progress.message || progress.Message || 'Unable to load master data. Please reload the page.');
                            setIsMastersLoading(false);
                        }
                    })
                    .catch(() => {});
            }, 250);

            try {
                const [mastersRes, umrRes, nextIpRes] = await Promise.all([
                    axios.get('/api/IPRegistration/Masters', { params: { requestId } }),
                    axios.get('/api/IPRegistration/UmrPatients'),
                    axios.get('/api/IPRegistration/NextIpNo')
                ]);

                const admissionTypes = mastersRes.data?.admissionTypes || mastersRes.data?.AdmissionTypes || [];
                setAdmissionTypeList(admissionTypes);
                setGuardianRelationList(mastersRes.data?.guardianRelations || mastersRes.data?.GuardianRelations || []);
                setConsultantList(mastersRes.data?.consultants || mastersRes.data?.Consultants || []);
                setCompanyList(mastersRes.data?.companies || mastersRes.data?.Companies || []);
                setWardList(mastersRes.data?.wards || mastersRes.data?.Wards || []);
                const hospital = mastersRes.data?.hospital || mastersRes.data?.Hospital || {};
                const hospitalAddress = [
                    hospital.address1 || hospital.Address1,
                    hospital.address2 || hospital.Address2,
                    hospital.address3 || hospital.Address3,
                    hospital.address4 || hospital.Address4
                ].filter(Boolean).join(', ');
                setHospitalInfo({
                    name: hospital.name || hospital.Name || '',
                    address: hospitalAddress
                });
                if (admissionTypes.length > 0) {
                    setSelectAdmissionType((current) => current || admissionOptionValue(admissionTypes[0]));
                }

                setUMRList((umrRes.data || []).map((x) => ({
                    ...x,
                    label: x.label || x.Label || `${x.umrNo || x.UMRNo || ''}, ${x.phoneNo || x.PhoneNo || ''}, ${x.prefix || x.Prefix || ''} ${x.patientName || x.PatientName || ''}`,
                    UMRNo: x.umrNo || x.UMRNo
                })));
                setIpNo(normalizeGeneratedIpNo(nextIpRes.data?.ipNo || nextIpRes.data?.IPNo || ''));
                if (nextIpRes.data?.warning || nextIpRes.data?.Warning) {
                    pendingSequenceWarningRef.current = nextIpRes.data.warning || nextIpRes.data.Warning;
                }

                setMastersProgress(100);
                setMastersProgressMessage('Master data loaded.');
            } catch (error) {
                console.error('Unable to load IP create initial data', error);
                setInitialLoadError(error.response?.data?.message || 'Unable to load IP Create data. Please reload the page.');
            } finally {
                clearInterval(progressTimer);
                setIsMastersLoading(false);
            }
        };

        loadIpCreateData();
    }, []);

    useEffect(() => {
        if (isMastersLoading) return;

        const pendingWarning = pendingSequenceWarningRef.current;
        if (!pendingWarning) return;

        pendingSequenceWarningRef.current = '';
        showSaveMessage(pendingWarning, 'warning');
    }, [isMastersLoading]);

    const loadConsultantDepartment = async (consultantCode, setDepartment, fallbackDepartment = '') => {
        if (!consultantCode) {
            setDepartment('');
            return { deptCode: '', deptName: '' };
        }
        try {
            const res = await axios.get(`/api/IPRegistration/DepartmentByConsultant/${encodeURIComponent(consultantCode)}`);
            const deptCode = res.data?.deptCode || res.data?.DeptCode || '';
            const deptName = res.data?.deptName || res.data?.DeptName || fallbackDepartment || deptCode;
            setDepartment(deptName);
            return { deptCode, deptName };
        } catch (error) {
            console.error('Unable to load consultant department', error);
            setDepartment(fallbackDepartment);
            return { deptCode: '', deptName: fallbackDepartment };
        }
    };

    const isFemalePatient = () => {
        const gender = getValue('genderCode', 'GenderCode', 'gender', 'Gender');
        const normalizedGender = String(gender || '').trim().toUpperCase();
        return normalizedGender === 'F' || normalizedGender === 'FEMALE';
    };

    const isGynecologyDepartment = (departmentName) => {
        const normalizedDepartment = String(departmentName || '').trim().toUpperCase();
        return normalizedDepartment.includes('GYNA') || normalizedDepartment.includes('GYNE') || normalizedDepartment.includes('OBST');
    };

    const warnGynecologySelection = () => {
        showSaveMessage('Gynecology consultant can be selected only for female patients.', 'warning');
    };

    const resetPackageDetails = () => {
        setPackageOptions([]);
        setSelectedPackageCode('');
        setPackageServiceCode('');
        setPackageCategory('');
        setPackageAmount('');
    };

    const loadPackagesByDepartment = async (deptCode) => {
        resetPackageDetails();

        if (!deptCode) return;

        try {
            const res = await axios.get('/api/IPRegistration/PackagesByDepartment', {
                params: { dept: deptCode }
            });
            setPackageOptions(Array.isArray(res.data) ? res.data : []);
        } catch (error) {
            console.error('Unable to load packages', error);
        }
    };

    const handlePackageChange = (packageCode) => {
        setSelectedPackageCode(packageCode);
        const selectedPackage = packageOptions.find((x) => String(x.code || x.Code) === String(packageCode));
        setPackageServiceCode(selectedPackage?.serCode || selectedPackage?.SerCode || '');
        setPackageCategory(selectedPackage?.pkgCat || selectedPackage?.PkgCat || '');
        setPackageAmount(selectedPackage?.amount ?? selectedPackage?.Amount ?? '');
    };

    const populatePatientDetails = async (data) => {
        const consultant = data.consultant || data.Consultant || '';
        const umrNo = data.umrNo || data.UMRNo || '';
        const loadedOpNo = data.opNo || data.OPNo || '';

        setPatientDetails(data);
        setHasFetchedPatient(true);
        setIsIpSaved(false);
        setOpNo(loadedOpNo);
        setSelectConsultantOneType(consultant);
        setCompanySelection(data.company || data.Company || '');
        setSelectAttendentType(data.guardianRelation || data.GuardianRelation || '');

        if (umrNo) {
            const selectedOption = UMRList.find((x) => String(x.UMRNo || x.umrNo) === String(umrNo))
                || { UMRNo: umrNo, label: `${umrNo}, ${data.phoneNo || data.PhoneNo || ''}, ${data.patientName || data.PatientName || ''}` };
            setSelectUMR(selectedOption);
        }

        if (consultant) {
            const { deptCode } = await loadConsultantDepartment(consultant, setSelectDepartmentType, data.department || data.Department || '');
            setPackageDepartmentCode(deptCode);
        } else {
            setSelectDepartmentType('');
            setPackageDepartmentCode('');
        }
    };

    const handleUmrChange = async (_, value) => {
        setSelectUMR(value);
        setPatientDetails({});
        setHasFetchedPatient(false);
        setIsIpSaved(false);
        setOpNo('');

        const umrNo = value?.UMRNo || value?.umrNo;
        if (!umrNo) return;

        try {
            const res = await axios.get(`/api/IPRegistration/PatientByUmr/${encodeURIComponent(umrNo)}`);
            await populatePatientDetails(res.data || {});
        } catch (error) {
            console.error('Unable to load UMR patient details', error);
        }
    };

    const handleOpLookup = async () => {
        if (!opNo.trim()) return;

        setHasFetchedPatient(false);
        setIsIpSaved(false);
        try {
            const res = await axios.get(`/api/IPRegistration/PatientByOpNo/${encodeURIComponent(opNo.trim())}`);
            await populatePatientDetails(res.data || {});
        } catch (error) {
            console.error('Unable to load OP patient details', error);
        }
    };

    const handleConsultantOneChange = async (event) => {
        const consultantCode = event.target.value;
        setSelectConsultantOneType(consultantCode);
        const { deptCode, deptName } = await loadConsultantDepartment(consultantCode, setSelectDepartmentType);
        if (isGynecologyDepartment(deptName) && !isFemalePatient()) {
            setSelectConsultantOneType('');
            setSelectDepartmentType('');
            setPackageDepartmentCode('');
            resetPackageDetails();
            warnGynecologySelection();
            return;
        }
        setPackageDepartmentCode(deptCode);
        resetPackageDetails();
    };

    const handleConsultantTwoChange = async (event) => {
        const consultantCode = event.target.value;
        setSelectConsultantTwoType(consultantCode);
        const { deptName } = await loadConsultantDepartment(consultantCode, setSelectDepartmentTwoType);
        if (isGynecologyDepartment(deptName) && !isFemalePatient()) {
            setSelectConsultantTwoType('');
            setSelectDepartmentTwoType('');
            warnGynecologySelection();
        }
    };

    const handleConsultantCountChange = (event) => {
        const count = Number(event.target.value);
        setConsultantCount(count);

        setAdditionalConsultants((current) =>
            current.map((item, index) => index + 3 <= count ? item : { consultant: '', department: '' })
        );
    };

    const handleAdditionalConsultantChange = async (index, consultantCode) => {
        setAdditionalConsultants((current) =>
            current.map((item, itemIndex) =>
                itemIndex === index ? { ...item, consultant: consultantCode } : item
            )
        );

        if (!consultantCode) {
            setAdditionalConsultants((current) =>
                current.map((item, itemIndex) =>
                    itemIndex === index ? { consultant: '', department: '' } : item
                )
            );
            return;
        }

        const { deptName } = await loadConsultantDepartment(consultantCode, () => {});

        if (isGynecologyDepartment(deptName) && !isFemalePatient()) {
            setAdditionalConsultants((current) =>
                current.map((item, itemIndex) =>
                    itemIndex === index ? { consultant: '', department: '' } : item
                )
            );
            warnGynecologySelection();
            return;
        }

        setAdditionalConsultants((current) =>
            current.map((item, itemIndex) =>
                itemIndex === index ? { consultant: consultantCode, department: deptName } : item
            )
        );
    };

    const isPackageEnabled = pkgFlag.trim().toUpperCase() === 'Yes';

    const toNumberOrNull = (value) => {
        if (value === undefined || value === null || value === '') return null;
        const numberValue = Number(value);
        return Number.isNaN(numberValue) ? null : numberValue;
    };

    const toText = (value) => {
        if (value === undefined || value === null) return '';
        return String(value);
    };

    const getApiErrorMessage = (error, fallback) => {
        const data = error.response?.data;
        if (data?.errors) {
            const modelMessages = Object.entries(data.errors)
                .flatMap(([field, messages]) => (messages || []).map((message) => `${field}: ${message}`))
                .join(' ');
            if (modelMessages) return modelMessages;
        }

        return data?.message || data?.title || fallback;
    };

    const showSaveMessage = (message, severity = 'success') => {
        setSaveSeverity(severity);
        setSaveMessage(message);
    };

    const handleSaveMessageClose = async () => {
        setSaveMessage('');

        if (clearAfterMessage) {
            setClearAfterMessage(false);
            await handleNew();
        }
    };

    const handleCallOffSave = async () => {
        if (!callOffIpNo.trim()) {
            showSaveMessage('IP number is required for call off.', 'error');
            return;
        }

        if (!SelectCallOffPresentType) {
            showSaveMessage('Present status is required.', 'error');
            return;
        }

        if (!callOffReason.trim()) {
            showSaveMessage('Call off reason is required.', 'error');
            return;
        }

        try {
            await axios.post('/api/IPRegistration/CallOff', {
                IP_NO: callOffIpNo.trim(),
                CALL_OFF: SelectCallOffPresentType,
                CALLOFF_REASON: callOffReason.trim()
            });
            showSaveMessage('Call off updated successfully.', 'success');
            setCallOffReason('');
            handleClose1();
        } catch (error) {
            showSaveMessage(getApiErrorMessage(error, 'Unable to update call off.'), 'error');
        }
    };

    const populateCallOffPatient = (data) => {
        const patient = data || {};
        setCallOffIpNo(patient.ipNo || patient.IPNo || '');
        setCallOffPatientName(patient.patientName || patient.PatientName || '');
        setSelectCallOffCurrentType(patient.callOff || patient.CallOff || 'No');
    };

    const fetchCallOffPatient = async (selectedIpNo = callOffIpNo) => {
        const value = selectedIpNo?.trim?.() || '';
        if (!value) return;

        try {
            const response = await axios.get(`/api/IPRegistration/CallOffPatient/${encodeURIComponent(value)}`);
            populateCallOffPatient(response.data || {});
        } catch (error) {
            setCallOffPatientName('');
            setSelectCallOffCurrentType('');
            showSaveMessage(getApiErrorMessage(error, 'Unable to load IP patient.'), 'error');
        }
    };

    const handleIpCancelSave = async () => {
        if (!cancelIpNo.trim()) {
            showSaveMessage('IP number is required for cancel.', 'error');
            return;
        }

        if (!cancelReason.trim()) {
            showSaveMessage('Cancel reason is required.', 'error');
            return;
        }

        try {
            await axios.post('/api/IPRegistration/Cancel', {
                IP_NO: cancelIpNo.trim(),
                IP_REASON: cancelReason.trim()
            });
            showSaveMessage('IP cancelled successfully.', 'success');
            setCancelIpNo('');
            setCancelReason('');
            handleCloseCancelDialog();
        } catch (error) {
            showSaveMessage(getApiErrorMessage(error, 'Unable to cancel IP admission.'), 'error');
        }
    };

    const handleSave = async () => {
        if (!hasFetchedPatient) {
            showSaveMessage('Please fetch patient details before saving.', 'error');
            return;
        }

        if (!ipNo) {
            showSaveMessage('IP number is required.', 'error');
            return;
        }

        if (!SelectUMR?.UMRNo && !getValue('umrNo', 'UMRNo')) {
            showSaveMessage('UMR number is required.', 'error');
            return;
        }

        if (!SelectConsultantOneType) {
            showSaveMessage('Consultant 1 is required.', 'error');
            return;
        }

        if ((
            isGynecologyDepartment(SelectDepartmentType) ||
            isGynecologyDepartment(SelectDepartmentTwoType) ||
            additionalConsultants.some((item, index) => index + 3 <= consultantCount && isGynecologyDepartment(item.department))
        ) && !isFemalePatient()) {
            warnGynecologySelection();
            return;
        }

        if (!SelectWardType) {
            showSaveMessage('Ward is required.', 'error');
            return;
        }

        if (!SelectedBedCode) {
            showSaveMessage('Please select a bed.', 'error');
            return;
        }

        if (isPackageEnabled && !selectedPackageCode) {
            showSaveMessage('Please select package details.', 'error');
            return;
        }

        const payload = {
            IP_NO: toText(ipNo),
            IP_DOA: admissionDate?.format('YYYY-MM-DD'),
            IP_TIME: toText(admissionTime),
            UMR_NO: toText(SelectUMR?.UMRNo || getValue('umrNo', 'UMRNo')),
            OP_NO: toText(opNo),
            ADM_TYPE: toText(SelectAdmissionType),
            IP_PREFIX: toText(getValue('prefix', 'Prefix')),
            IP_NAME: toText(getValue('patientName', 'PatientName')),
            IP_SEX: toText(getValue('genderCode', 'GenderCode', 'gender', 'Gender')),
            IP_AGE: toNumberOrNull(getValue('age', 'Age')),
            IP_DMY: toText(getValue('ageType', 'AgeType')),
            IP_DOB: getValue('dob', 'Dob') || null,
            IP_ADD1: toText(getValue('village', 'Village')),
            IP_ADD2: toText(getValue('mandal', 'Mandal')),
            IP_ADD3: toText(getValue('district', 'District')),
            IP_ADD4: toText(getValue('state', 'State')),
            IP_CITY: toText(getValue('city', 'City')),
            IP_PINCODE: toText(getValue('pinCode', 'PinCode', 'pincode', 'Pincode')),
            IP_TELPH: toText(getValue('phoneNo', 'PhoneNo')),
            IP_TELPH2: toText(getValue('emergencyNo', 'EmergencyNo')),
            IP_EMAIL: toText(getValue('email', 'Email')),
            IP_RELIGION: toText(getValue('religion', 'Religion')),
            IP_OCC: toText(getValue('occupation', 'Occupation')),
            IP_QLFY: toText(getValue('education', 'Education')),
            IP_MARITAL: toText(getValue('maritalStatus', 'MaritalStatus')),
            IP_CONDOC: toText(SelectConsultantOneType),
            IP_CONDOC2: toText(SelectConsultantTwoType),
            IP_CONDOC3: toText(consultantCount >= 3 ? additionalConsultants[0]?.consultant : ''),
            IP_CONDOC4: toText(consultantCount >= 4 ? additionalConsultants[1]?.consultant : ''),
            IP_CONDOC5: toText(consultantCount >= 5 ? additionalConsultants[2]?.consultant : ''),
            IP_DEPT: toText(packageDepartmentCode || getValue('department', 'Department') || SelectDepartmentType),
            IP_DEPT2: toText(SelectDepartmentTwoType),
            IP_DEPT3: toText(consultantCount >= 3 ? additionalConsultants[0]?.department : ''),
            IP_DEPT4: toText(consultantCount >= 4 ? additionalConsultants[1]?.department : ''),
            IP_DEPT5: toText(consultantCount >= 5 ? additionalConsultants[2]?.department : ''),
            IP_WARD: toText(SelectWardType),
            WD_TYPE: toText(wardType),
            BED_NO: toText(bedNo),
            FLOOR_NO: toText(floorType),
            IP_REFDOC: toText(getValue('referral', 'Referral')),
            IP_DIAG: toText(getValue('diagnosis', 'Diagnosis')),
            IP_PATCAT: toText(getValue('patientCategory', 'PatientCategory')),
            PAT_CRF: toText(billType || getValue('billType', 'BillType')),
            COMP_REF: toText(SelectCompanyType || getValue('company', 'Company')),
            SER_RATE: toText(SelectCompanyCategoryType || getValue('companyCategory', 'CompanyCategory')),
            AADHAR_NO: toText(getValue('aadharNo', 'AadharNo')),
            MLC_NO: toText(caseType === 'MLC' ? mlcNo : ''),
            CLAIM_NO: toText(formExtras.claimNo),
            IP_FGNAME: toText(formExtras.attenderName || getValue('guardian', 'Guardian') || getValue('fatherName', 'FatherName')),
            IP_RELSHIP: toText(SelectAttendentType),
            IP_DIS_STATUS: toText(formExtras.dischargeStatus),
            INSUR_COMP: toText(SelectInsuranceCompanyType || formExtras.insuranceCompany),
            EMP_CODE: toText(formExtras.employeeCode),
            POLICY_NO: toText(formExtras.policyNo),
            EMP_NAME: toText(formExtras.employeeName),
            EMP_DESG: toText(formExtras.employeeDesignation),
            REL_NAME: toText(formExtras.relativeName),
            REL_SHIP: toText(formExtras.relationship),
            EST_AMT: toNumberOrNull(formExtras.estimatedAmount),
            IN_PATMEDCARD: toText(formExtras.medicalCardNo),
            IN_PATREFNO: toText(formExtras.referralNo),
            SOCIAL_STATUS: toText(getValue('socialStatus', 'SocialStatus')),
            PKG_YN: isPackageEnabled ? 'Yes' : 'No',
            PKG_NAME: toText(isPackageEnabled ? selectedPackageCode : ''),
            PKG_CODE: toText(isPackageEnabled ? packageServiceCode : ''),
            PKG_CAT: toText(isPackageEnabled ? packageCategory : ''),
            PKG_AMT: isPackageEnabled ? toNumberOrNull(packageAmount) : null,
            pkg_frdt: formExtras.packageFrom?.format?.('YYYY-MM-DD') || null,
            pkg_todt: formExtras.packageTo?.format?.('YYYY-MM-DD') || null,
            PKG_HOSPAMT: toNumberOrNull(formExtras.packageHospAmount),
            PKG_LABAMT: toNumberOrNull(formExtras.packageLabAmount),
            PKG_PHAAMT: toNumberOrNull(formExtras.packagePhaAmount),
            SelectedBedCode: toText(SelectedBedCode),
            AGE_YEARS: toNumberOrNull(getValue('ageYears', 'AgeYears')),
            AGE_MONTHS: toNumberOrNull(getValue('ageMonths', 'AgeMonths')),
            AGE_DAYS: toNumberOrNull(getValue('ageDays', 'AgeDays')),
            COMP_ID: localStorage.getItem("compId"),
            USER_ID: localStorage.getItem("userId")
        };

        setIsSaving(true);
        try {
            const response = await axios.post('/api/IPRegistration/Save', payload);
            showSaveMessage(response.data?.message || 'Saved successfully.', 'success');
            setUMRList((current) => current.filter((x) => String(x.UMRNo || x.umrNo || '') !== String(payload.UMR_NO)));
            setIsIpSaved(true);
        } catch (error) {
            const message = getApiErrorMessage(error, 'Unable to save IP registration.');

            if (message?.toLowerCase() === 'patient already admitted.') {
                setClearAfterMessage(true);
            }

            showSaveMessage(message, 'error');
        } finally {
            setIsSaving(false);
        }
    };

    const handleNew = async () => {
        setSelectUMR(null);
        setPatientDetails({});
        setHasFetchedPatient(false);
        setIsIpSaved(false);
        setOpNo('');
        setSelectAttendentType('');
        setSelectCallOffPresentType('');
        setSelectCallOffCurrentType('');
        setSelectConsultantOneType('');
        setSelectConsultantTwoType('');
        setConsultantCount(2);
        setAdditionalConsultants([
            { consultant: '', department: '' },
            { consultant: '', department: '' },
            { consultant: '', department: '' }
        ]);
        setSelectDepartmentType('');
        setPackageDepartmentCode('');
        setSelectDepartmentTwoType('');
        setSelectWardType('');
        setBedList([]);
        setSelectedBedCode('');
        setWardType('');
        setBedNo('');
        setFloorType('');
        setSelectCompanyType('');
        setSelectCompanyCategoryType('');
        setSelectInsuranceCompanyType('');
        setBillType('');
        setPkgFlag('No');
        setCaseType('Non-MLC');
        setMlcNo('');
        resetPackageDetails();
        setFormExtras({
            claimNo: '',
            attenderName: '',
            dischargeStatus: '',
            dischargeDate: '',
            insuranceCompany: '',
            employeeCode: '',
            policyNo: '',
            employeeName: '',
            employeeDesignation: '',
            relativeName: '',
            relationship: '',
            estimatedAmount: '',
            medicalCardNo: '',
            referralNo: '',
            packageFrom: null,
            packageTo: null,
            packageHospAmount: '',
            packageLabAmount: '',
            packagePhaAmount: ''
        });
        if (caseSheetPdfUrl) {
            URL.revokeObjectURL(caseSheetPdfUrl);
            setCaseSheetPdfUrl('');
        }
        setOpenCaseSheet(false);

        try {
            const nextIpRes = await axios.get('/api/IPRegistration/NextIpNo');
            setIpNo(normalizeGeneratedIpNo(nextIpRes.data?.ipNo || nextIpRes.data?.IPNo || ''));
            if (nextIpRes.data?.warning || nextIpRes.data?.Warning) {
                showSaveMessage(nextIpRes.data.warning || nextIpRes.data.Warning, 'warning');
            }
        } catch (error) {
            showSaveMessage(error.response?.data?.message || 'Unable to generate IP number.', 'error');
        }
    };

    const handleCaseSheetView = () => {
        if (!isIpSaved) {
            showSaveMessage('Please save the IP admission before viewing the case sheet.', 'error');
            return;
        }

        const doc = new jsPDF({
            orientation: 'portrait',
            unit: 'pt',
            format: 'a4'
        });

        const pageWidth = doc.internal.pageSize.getWidth();
        const pageHeight = doc.internal.pageSize.getHeight();
        const left = 82;
        const right = pageWidth - left;
        const tableWidth = right - left;
        const labelWidth = 180;
        const valueWidth = tableWidth - labelWidth;
        const footerTop = pageHeight - 60;
        const currentDate = dayjs();
        const ageText = `${getValue('age', 'Age') || ''} ${getValue('ageType', 'AgeType') || 'Years'}`.trim();
        const consultantName = getMasterName(ConsultantList, SelectConsultantOneType);
        const consultantTwoName = getMasterName(ConsultantList, SelectConsultantTwoType);
        const selectedConsultantNames = [
            consultantName,
            consultantTwoName,
            ...additionalConsultants
                .slice(0, Math.max(0, consultantCount - 2))
                .map((item) => getMasterName(ConsultantList, item.consultant))
        ].filter(Boolean);
        const wardName = getMasterName(WardList, SelectWardType);
        const cleanPdfValue = (value) => String(value ?? '').trim();
        const formatCurrency = (value) => {
            const numberValue = Number(value || 0);
            if (!numberValue) return '';
            return numberValue.toLocaleString('en-IN');
        };
        const writeFooter = () => {
            doc.setFont('helvetica', 'normal');
            doc.setFontSize(8);
            doc.setTextColor(80, 80, 80);
            if (hospitalInfo.name || hospitalInfo.address) {
                doc.text([hospitalInfo.name, hospitalInfo.address].filter(Boolean).join(' - '), pageWidth / 2, pageHeight - 46, { align: 'center' });
            }
            doc.text(`Printed: ${currentDate.format('DD/MM/YYYY HH:mm')}`, left, pageHeight - 32);
            doc.text(`Printed By: ${localStorage.getItem('userName') || localStorage.getItem('userId') || 'Admin'}`, right, pageHeight - 32, { align: 'right' });
            doc.setTextColor(0, 0, 0);
        };
        const getSectionHeight = (rows) => {
            const headerHeight = 21;
            const rowHeight = 18;
            const titleHeight = 19;
            const bottomGap = 26;
            return titleHeight + headerHeight + rows.reduce((total, [, value]) => {
                const lines = doc.splitTextToSize(cleanPdfValue(value), valueWidth - 14);
                return total + Math.max(rowHeight, 8 + (lines.length * 12));
            }, 0) + bottomGap;
        };
        const ensureSectionSpace = (rows, y) => {
            if (y + getSectionHeight(rows) <= footerTop) {
                return y;
            }

            writeFooter();
            doc.addPage();
            return 96;
        };
        const drawTitle = () => {
            doc.setFont('helvetica', 'bold');
            doc.setFontSize(20);
            doc.text('Admission Record', pageWidth / 2, 96, { align: 'center' });
        };
        const drawSection = (title, rows, y) => {
            const headerHeight = 21;
            const rowHeight = 18;
            y = ensureSectionSpace(rows, y);

            doc.setFont('helvetica', 'bold');
            doc.setFontSize(16);
            doc.text(title, left, y);
            y += 19;

            doc.setDrawColor(140, 140, 140);
            doc.setFillColor(207, 207, 207);
            doc.rect(left, y, tableWidth, headerHeight, 'FD');
            doc.line(left + labelWidth, y, left + labelWidth, y + headerHeight);

            doc.setFont('helvetica', 'normal');
            doc.setFontSize(11);
            doc.text('Field', left + 7, y + 14);
            doc.text('Example', left + labelWidth + 7, y + 14);
            y += headerHeight;

            rows.forEach(([label, value]) => {
                const text = cleanPdfValue(value);
                const lines = doc.splitTextToSize(text, valueWidth - 14);
                const height = Math.max(rowHeight, 8 + (lines.length * 12));

                doc.rect(left, y, tableWidth, height);
                doc.line(left + labelWidth, y, left + labelWidth, y + height);
                doc.text(label, left + 7, y + 13);
                doc.text(lines.length ? lines : [''], left + labelWidth + 7, y + 13);
                y += height;
            });

            return y + 26;
        };

        const uhid = SelectUMR?.UMRNo || getValue('umrNo', 'UMRNo');
        const gender = getValue('gender', 'Gender', 'genderCode', 'GenderCode');
        const dob = formatCaseSheetDate(getValue('dob', 'Dob'));
        const admissionDateTime = `${admissionDate?.format('DD-MMM-YYYY') || ''} ${admissionTime || ''}`.trim();
        const admittingDoctor = selectedConsultantNames.map((name, index) => `${index + 1}. ${name}`).join('\n');
        const billingType = billType || getValue('billType', 'BillType') || getValue('patientCategory', 'PatientCategory');
        const selectedCompany = CompanyList.find((company) => String(company.code || company.Code || company.id || company.Id) === String(SelectCompanyType));
        const companyName = selectedCompany?.name || selectedCompany?.Name || getValue('company', 'Company');
        const companyCategory = SelectCompanyCategoryType || selectedCompany?.category || selectedCompany?.Category || getValue('companyCategory', 'CompanyCategory');
        const insuranceName = SelectInsuranceCompanyType === 1 || SelectInsuranceCompanyType === '1'
            ? 'General'
            : SelectInsuranceCompanyType === 2 || SelectInsuranceCompanyType === '2'
                ? 'Aarogya Sri'
                : formExtras.insuranceCompany;
        const emergencyContactName = formExtras.attenderName || getValue('guardian', 'Guardian') || getValue('fatherName', 'FatherName');
        const emergencyContactMobile = getValue('guardianPhoneNo', 'GuardianPhoneNo') || getValue('phoneNo', 'PhoneNo');

        drawTitle();
        let y = 132;
        y = drawSection('Patient Information', [
            ['UHID', uhid],
            ['IP Number', ipNo],
            ['Patient Name', getValue('patientName', 'PatientName')],
            ['Gender', gender],
            ['Age/DOB', `${ageText || ''}${dob ? ` / ${dob}` : ''}`],
            ['Mobile', getValue('phoneNo', 'PhoneNo')],
            ['Blood Group', getValue('bloodGroup', 'BloodGroup')]
        ], y);

        y = drawSection('Admission Details', [
            ['Admission Date & Time', admissionDateTime],
            ['Admission Type', SelectAdmissionType || caseType],
            ['Department', SelectDepartmentType],
            ['Admitting Doctor', admittingDoctor],
            ['Diagnosis', getValue('diagnosis', 'Diagnosis')]
        ], y);

        y = drawSection('Ward & Bed Allocation', [
            ['Ward', wardName || wardType],
            ['Bed', bedNo || SelectedBedCode],
            ['Floor', floorType]
        ], y);

        y = drawSection('Insurance/Billing', [
            ['Billing Type', billingType],
            ['Company Name', companyName],
            ['Company Category', companyCategory],
            ['Insurance Name', insuranceName]
        ], y);

        drawSection('Emergency Contact', [
            ['Name', emergencyContactName],
            ['Relationship', formExtras.relationship || getValue('guardianRelation', 'GuardianRelation')],
            ['Mobile', emergencyContactMobile]
        ], y);
        writeFooter();

        if (caseSheetPdfUrl) {
            URL.revokeObjectURL(caseSheetPdfUrl);
        }

        const blobUrl = URL.createObjectURL(doc.output('blob'));
        setCaseSheetPdfUrl(blobUrl);
        setOpenCaseSheet(true);
    };

    useEffect(() => {
        if (isPackageEnabled) {
            loadPackagesByDepartment(packageDepartmentCode);
        } else {
            resetPackageDetails();
        }
    }, [isPackageEnabled, packageDepartmentCode]);

    const loadAvailableBeds = async (wardCode = '') => {
        const response = await axios.get('/api/IPRegistration/Beds', {
            params: wardCode ? { wardCode } : {}
        });
        setBedList(response.data || []);
    };

    const clearBedSelection = () => {
        setSelectedBedCode('');
        setSelectWardType('');
        setWardType('');
        setBedNo('');
        setFloorType('');
    };

    const handleAvailableBedsOpen = async () => {
        try {
            await loadAvailableBeds(SelectWardType);
            setOpen2(true);
        } catch (error) {
            console.error('Unable to load available beds', error);
        }
    };

    const handleBedSelection = async (bed) => {
        if (!(bed.isAvailable ?? bed.IsAvailable)) return;

        const code = bed.code || bed.Code || '';
        if (code && code === SelectedBedCode) {
            clearBedSelection();
            try {
                await loadAvailableBeds();
            } catch (error) {
                console.error('Unable to load available beds', error);
            }
            return;
        }

        setSelectedBedCode(code);
        setSelectWardType(bed.wardCode || bed.WardCode || '');
        setWardType(bed.wardType || bed.WardType || '');
        setBedNo(bed.bedNo || bed.BedNo || '');
        setFloorType(bed.floorType || bed.FloorType || '');
    };

    const handleWardChange = (event) => {
        setSelectWardType(event.target.value);
        setSelectedBedCode('');
        setWardType('');
        setBedNo('');
        setFloorType('');
    };

    const bedGroups = BedList.reduce((groups, bed) => {
        const wardName = bed.wardName || bed.WardName || 'Ward';
        const floorNo = bed.floorType || bed.FloorType || '-';
        const roomNo = bed.roomNo || bed.RoomNo || bed.wardType || bed.WardType || bed.floorType || bed.FloorType || '-';
        const key = `${wardName}|${floorNo}|${roomNo}`;
        if (!groups[key]) groups[key] = { wardName, floorNo, roomNo, beds: [] };
        groups[key].beds.push(bed);
        return groups;
    }, {});


    return (
        <>
            <Modal
                open={openCaseSheet}
                onClose={handleCloseCaseSheet}
                aria-labelledby="case-sheet-view-title"
                aria-describedby="case-sheet-view-pdf">
                <Box
                    sx={{
                        position: 'absolute',
                        top: '50%',
                        left: '50%',
                        transform: 'translate(-50%, -50%)',
                        width: '80vw',
                        height: '86vh',
                        bgcolor: 'background.paper',
                        border: '1px solid #ddd',
                        boxShadow: 24,
                        p: 2
                    }}>
                    <div className="d-flex justify-content-between align-items-center" style={{ marginBottom: "10px" }}>
                        <h3 id="case-sheet-view-title" className="hd text-primary" style={{ margin: 0 }}>Case Sheet View</h3>
                        <Button onClick={handleCloseCaseSheet} size="small" variant="contained" color="error" startIcon={<FaRegWindowClose />}>Close</Button>
                    </div>
                    <Divider style={{ border: "1px solid dimgray", marginBottom: "10px" }} />
                    {caseSheetPdfUrl && (
                        <iframe
                            id="case-sheet-view-pdf"
                            title="Case Sheet View"
                            src={caseSheetPdfUrl}
                            style={{ width: "100%", height: "calc(100% - 58px)", border: "1px solid #c7c7c7" }}
                        />
                    )}
                </Box>
            </Modal>
            <Snackbar open={!!initialLoadError} anchorOrigin={{ vertical: 'top', horizontal: 'center' }}>
                <Alert
                    severity="error"
                    variant="filled"
                    action={<Button color="inherit" size="small" onClick={() => window.location.reload()}>Reload</Button>}
                >
                    {initialLoadError}
                </Alert>
            </Snackbar>
            <Snackbar open={!!saveMessage} autoHideDuration={3500} onClose={handleSaveMessageClose} anchorOrigin={{ vertical: 'top', horizontal: 'center' }}>
                <Alert severity={saveSeverity} variant="filled" onClose={handleSaveMessageClose}>
                    {saveMessage}
                </Alert>
            </Snackbar>
            <Backdrop open={isMastersLoading} sx={{ color: '#fff', zIndex: 9999 }}>
                <div style={{ minWidth: 280, textAlign: 'center' }}>
                    <CircularProgress color="inherit" size={34} />
                    <div style={{ marginTop: 12, fontSize: 14 }}>{mastersProgressMessage}</div>
                    <div style={{ marginTop: 6, marginBottom: 10, fontSize: 16, fontWeight: 600 }}>{mastersProgress}%</div>
                    <LinearProgress color="inherit" variant="determinate" value={mastersProgress} />
                </div>
            </Backdrop>
            <Modal
                open={openCancelDialog}
                onClose={handleCloseCancelDialog}
                aria-labelledby="ip-cancel-title"
                aria-describedby="ip-cancel-description"
            >
                <Box sx={Vstyle} className="ModelBoxx" style={{ padding: "15px", height: "auto" }}>
                    <Typography id="ip-cancel-title" variant="h6" component="h2">
                        <h3 className="hd text-primary" style={{ marginTop: "10px", marginBottom: "10px", width: "100% !important" }}>IP Cancel</h3>
                    </Typography>
                    <Divider style={{ border: "1px solid dimgray", marginTop: "5px" }} />
                    <Typography id="ip-cancel-description" sx={{ mt: 2 }}>
                        <div className="col-sm-12">
                            <div className="row">
                                <div className="col-sm-12">
                                    <InputLabel className="Mandatory-text">Patient</InputLabel>
                                    <FormControl className="W-100">
                                        <Autocomplete
                                            options={cancelPatientOptions}
                                            value={cancelPatientOptions.find((x) => x.IPNo === cancelIpNo) || null}
                                            onChange={(_, value) => setCancelIpNo(value?.IPNo || '')}
                                            getOptionLabel={(option) => typeof option === 'string' ? option : option.label || ''}
                                            renderInput={(params) => <TextField {...params} variant="outlined" size="small" placeholder="IP No, Phone No, Patient Name" />}
                                        />
                                    </FormControl>
                                </div>
                            </div>
                        </div>
                        <div className="col-sm-12" style={{ marginTop: "15px" }}>
                            <div className="row">
                                <div className="col-sm-12">
                                    <InputLabel className="Mandatory-text">Reason</InputLabel>
                                    <FormControl className="W-100">
                                        <TextField
                                            variant="outlined"
                                            size="small"
                                            multiline
                                            minRows={3}
                                            value={cancelReason}
                                            onChange={(e) => setCancelReason(e.target.value)}
                                            placeholder="Enter cancel reason"
                                        />
                                    </FormControl>
                                </div>
                            </div>
                        </div>
                        <Divider style={{ border: "1px solid dimgray", marginTop: "10px" }} />
                        <div className="col-sm-12 d-flex justify-content-end" style={{ marginTop: "10px" }}>
                            <Button onClick={handleIpCancelSave} size="small" variant="contained" color="primary" style={{ marginRight: "10px" }}>Cancel</Button>
                            <Button onClick={handleCloseCancelDialog} size="small" variant="contained" color="error" startIcon={<FaRegWindowClose />}>Close</Button>
                        </div>
                    </Typography>
                </Box>
            </Modal>
            <div className="right-content">

                <div className="breadcrumb flat" style={{ marginTop: "10px", marginBottom: "0px" }}>
                    <Link href="#">Home</Link>
                    <Link href="#">InPatient</Link>
                    <Link href="#" className="active">InPatient Registration</Link>
                </div>

                <div className="col-sm-12">
                    <div className="card shadow border-0" ref={elementRef} style={{ background: '#fff', padding: '10px', margin: "0px 0px" }}>
                        <div className="row">
                            <div className="col-sm-3">
                                <h3 className="hd  text-primary" style={{ marginTop: "10px", marginBottom: "10px", width: "100% !important" }}>InPatient Registration</h3>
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
                        <fieldset
                            disabled={isIpSaved}
                            aria-disabled={isIpSaved}
                            style={{
                                border: 0,
                                padding: 0,
                                margin: 0,
                                minWidth: 0,
                                width: "100%",
                                pointerEvents: isIpSaved ? "none" : "auto",
                                opacity: isIpSaved ? 0.65 : 1
                            }}
                        >
                        <div className="col-sm-12" style={{ marginTop: "10px" }} >
                            <div className="row">
                                <div className="col-sm-5">
                                    <div className="row">
                                        <div className="col-sm-4">
                                            <InputLabel>Admin Type </InputLabel>
                                            <FormControl size="small" className="W-100">
                                                <Select labelId="SelectAdmissionType" value={SelectAdmissionType} onChange={(e) => setSelectAdmissionType(e.target.value)}>
                                                    <MenuItem value=""><em>None</em></MenuItem>
                                                    {AdmissionTypeList.map((x) => (
                                                        <MenuItem key={x.id || x.Id} value={x.code || x.Code || x.name || x.Name}>{x.name || x.Name}</MenuItem>
                                                    ))}
                                                </Select>
                                            </FormControl>
                                        </div>
                                        <div className="col-sm-5">
                                            <InputLabel className="Mandatory-text">UHID / UMR No</InputLabel>
                                            <Autocomplete
                                                disablePortal
                                                options={UMRList}
                                                value={SelectUMR}
                                                onChange={handleUmrChange}
                                                size='small'
                                                renderInput={(params) => <TextField {...params} />}
                                            />
                                        </div>
                                        <div className="col-sm-3">
                                            <Button onClick={handleOpen1} size="small" variant="contained" color="primary" style={{ width: "100%", marginTop: "20px" }}>Call Off</Button>
                                            <Modal
                                                open={open1}
                                                onClose={handleClose1}
                                                aria-labelledby="modal-modal-title1"
                                                aria-describedby="modal-modal-description1"
                                            >
                                                <Box sx={CallOffstyle} className="ModelBoxx" style={{ padding: "15px;", height: "auto" }}>
                                                    <Typography id="modal-modal-title1" variant="h6" component="h2">
                                                        <h3 className="hd  text-primary" style={{ marginTop: "10px", marginBottom: "10px", width: "100% !important" }}>Call Off (Yes/No) IP Services</h3>
                                                    </Typography>
                                                    <Divider style={{ border: "1px solid dimgray", marginTop: "5px" }} />
                                                    <Typography id="modal-modal-description1" sx={{ mt: 2 }}>
                                                        <div className="col-sm-12">
                                                            <div className="row">
                                                                <div className="col-sm-4">
                                                                    <InputLabel className="Mandatory-text">Patient No</InputLabel>
                                                                    <FormControl className="W-100">
                                                                        <Autocomplete
                                                                            freeSolo
                                                                            options={callOffPatientOptions}
                                                                            value={callOffIpNo}
                                                                            inputValue={callOffIpNo}
                                                                            onInputChange={(_, value) => setCallOffIpNo(value || '')}
                                                                            onChange={(_, value) => {
                                                                                if (typeof value === 'string') {
                                                                                    setCallOffIpNo(value);
                                                                                    fetchCallOffPatient(value);
                                                                                    return;
                                                                                }
                                                                                if (value) {
                                                                                    populateCallOffPatient(value);
                                                                                }
                                                                            }}
                                                                            getOptionLabel={(option) => typeof option === 'string' ? option : option.label || option.IPNo || ''}
                                                                            renderInput={(params) => (
                                                                                <TextField
                                                                                    {...params}
                                                                                    variant="outlined"
                                                                                    size="small"
                                                                                    onKeyDown={(e) => {
                                                                                        if (e.key === 'Enter') {
                                                                                            e.preventDefault();
                                                                                            fetchCallOffPatient();
                                                                                        }
                                                                                    }}
                                                                                />
                                                                            )}
                                                                        />
                                                                    </FormControl>
                                                                </div>
                                                                <div className="col-sm-8">
                                                                    <InputLabel className="Mandatory-text">Patient Name</InputLabel>
                                                                    <FormControl className="W-100">
                                                                        <TextField variant="outlined" size="small" value={callOffPatientName} InputProps={{ readOnly: true }} />
                                                                    </FormControl>
                                                                </div>
                                                                
                                                            </div>
                                                        </div>
                                                        <div className="col-sm-12" style={{ marginTop: "15px" }}>
                                                            <div className="row">
                                                                <div className="col-sm-6">
                                                                    <InputLabel>Present Status</InputLabel>
                                                                    <FormControl size="small" className="W-100">
                                                                        <Select labelId="SelectCallOffPresentType" value={SelectCallOffPresentType} onChange={(e) => setSelectCallOffPresentType(e.target.value)}>
                                                                            <MenuItem value=""><em>None</em></MenuItem>
                                                                            <MenuItem value="Yes">Yes</MenuItem>
                                                                            <MenuItem value="No">No</MenuItem>
                                                                        </Select>
                                                                    </FormControl>
                                                                </div>
                                                                <div className="col-sm-6">
                                                                    <InputLabel className="Mandatory-text">Current Status</InputLabel>
                                                                    <FormControl size="small" className="W-100">
                                                                        <Select labelId="SelectCallOffCurrentType" value={SelectCallOffCurrentType} disabled>
                                                                            <MenuItem value=""><em>None</em></MenuItem>
                                                                            <MenuItem value="Yes">Yes</MenuItem>
                                                                            <MenuItem value="No">No</MenuItem>
                                                                        </Select>
                                                                    </FormControl>
                                                                </div>

                                                            </div>
                                                        </div>
                                                        <div className="col-sm-12" style={{ marginTop: "15px" }}>
                                                            <div className="row">
                                                                <div className="col-sm-12">
                                                                    <InputLabel>Reasons</InputLabel>
                                                                    <FormControl className="W-100">
                                                                        <TextField variant="outlined" size="small" value={callOffReason} onChange={(e) => setCallOffReason(e.target.value)} />
                                                                    </FormControl>
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <Divider style={{ border: "1px solid dimgray", marginTop: "10px" }} />
                                                        <div className="col-sm-12 d-flex justify-content-end" style={{ marginTop: "10px" }}>
                                                            <Button onClick={handleCallOffSave} size="small" variant="contained" color="primary" style={{ marginRight:"10px" }} >Call Off</Button>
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
                                        <div className="col-sm-12">
                                            <InputLabel>Village/Address </InputLabel>
                                            <FormControl className="W-100">
                                                <TextField variant="outlined" size="small" value={getValue('village', 'Village')} />
                                            </FormControl>
                                        </div>
                                    </div>
                                </div>
                                <div className="col-sm-3">
                                    <div className="row">
                                        <div className="col-sm-8">
                                            <InputLabel className="Mandatory-text">Date Of Admission</InputLabel>
                                            <LocalizationProvider dateAdapter={AdapterDayjs}>
                                                <DemoContainer components={['DatePicker']}>
                                                    <DatePicker value={admissionDate} readOnly size="small" format="DD-MM-YYYY" />
                                                </DemoContainer>
                                            </LocalizationProvider>
                                        </div>
                                        <div className="col-sm-4">
                                            <InputLabel className="Mandatory-text">Time</InputLabel>
                                            <FormControl className="W-100">
                                                <TextField variant="outlined" size="small" value={admissionTime} slotProps={{ input: { readOnly: true } }} />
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
                                            <InputLabel className="Mandatory-text">OP No.</InputLabel>
                                            <div className="d-flex">
                                                <FormControl className="W-100">
                                                    <TextField variant="outlined" size="small" required value={opNo} onChange={(e) => setOpNo(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleOpLookup()} />
                                                </FormControl>
                                                <Button size="small" variant="contained" onClick={handleOpLookup} style={{ marginLeft: "5px" }}>Fetch</Button>
                                            </div>
                                        </div>
                                        <div className="col-sm-6">
                                            <InputLabel className="Mandatory-text">IP No.</InputLabel>
                                            <FormControl className="W-100">
                                                <TextField variant="outlined" size="small" required value={ipNo} />
                                            </FormControl>
                                        </div>
                                    </div>
                                </div>
                                <div className="col-sm-4">
                                    <div className="row">
                                        <div className="col-sm-6">
                                            <InputLabel>Mandal </InputLabel>
                                            <FormControl className="W-100">
                                                <TextField variant="outlined" size="small" value={getValue('mandal', 'Mandal')} />
                                            </FormControl>
                                        </div>
                                        <div className="col-sm-6">
                                            <InputLabel>District </InputLabel>
                                            <FormControl className="W-100">
                                                <TextField variant="outlined" size="small" value={getValue('district', 'District')} />
                                            </FormControl>
                                        </div>
                                    </div>
                                </div>
                                <div className="col-sm-3">
                                    <div className="row">
                                        <div className="col-sm-12">
                                            <InputLabel>Case Type </InputLabel>
                                            <FormControl className="W-100">
                                                <Select value={caseType} onChange={(e) => { setCaseType(e.target.value); if (e.target.value === "Non-MLC") { setMlcNo("");}}} >
                                                    <MenuItem value="Non-MLC">Non-MLC</MenuItem>
                                                    <MenuItem value="MLC">MLC</MenuItem>
                                                </Select>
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
                                            <InputLabel className="Mandatory-text">Prefix</InputLabel>
                                            <FormControl className="W-100">
                                                <TextField variant="outlined" size="small" required value={getValue('prefix', 'Prefix')} />
                                            </FormControl>
                                        </div>
                                        <div className="col-sm-9">
                                            <InputLabel className="Mandatory-text">Patient Name</InputLabel>
                                            <FormControl className="W-100">
                                                <TextField variant="outlined" size="small" required value={getValue('patientName', 'PatientName')} />
                                            </FormControl>
                                        </div>
                                    </div>
                                </div>
                                <div className="col-sm-4">
                                    <div className="row">
                                        <div className="col-sm-6">
                                            <InputLabel>Emergency No. </InputLabel>
                                            <FormControl className="W-100">
                                                <TextField variant="outlined" size="small" value={getValue('emergencyNo', 'EmergencyNo')} />
                                            </FormControl>
                                        </div>
                                        <div className="col-sm-6">
                                            <InputLabel>Phone No. </InputLabel>
                                            <FormControl className="W-100">
                                                <TextField variant="outlined" size="small" value={getValue('phoneNo', 'PhoneNo')} />
                                            </FormControl>
                                        </div>
                                    </div>
                                </div>
                                <div className="col-sm-3">
                                    <div className="row">
                                        <div className="col-sm-12">
                                            <InputLabel>MLC No. </InputLabel>
                                            <FormControl className="W-100">
                                                <TextField variant="outlined" size="small" value={mlcNo} onChange={(e) => setMlcNo(e.target.value)} disabled={caseType !== "MLC"}/>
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
                                        <div className="col-sm-4">
                                            <InputLabel>Gender </InputLabel>
                                            <FormControl className="W-100">
                                                <TextField variant="outlined" size="small" value={getValue('gender', 'Gender')} />
                                            </FormControl>
                                        </div>
                                        <div className="col-sm-2">
                                            <InputLabel>Age </InputLabel>
                                            <FormControl className="W-100">
                                                <TextField variant="outlined" size="small" value={getValue('age', 'Age')} />
                                            </FormControl>
                                        </div>
                                        <div className="col-sm-2">
                                            <InputLabel>Years </InputLabel>
                                            <FormControl className="W-100">
                                                <TextField variant="outlined" size="small" value={getValue('ageYears', 'AgeYears')} />
                                            </FormControl>
                                        </div>
                                        <div className="col-sm-2">
                                            <InputLabel>Months </InputLabel>
                                            <FormControl className="W-100">
                                                <TextField variant="outlined" size="small" value={getValue('ageMonths', 'AgeMonths')} />
                                            </FormControl>
                                        </div>
                                        <div className="col-sm-2">
                                            <InputLabel>Days </InputLabel>
                                            <FormControl className="W-100">
                                                <TextField variant="outlined" size="small" value={getValue('ageDays', 'AgeDays')} />
                                            </FormControl>
                                        </div>
                                    </div>
                                </div>
                                <div className="col-sm-4">
                                    <div className="row">
                                        <div className="col-sm-6">
                                            <InputLabel>Corporate Name </InputLabel>
                                            <FormControl className="W-100">
                                                <TextField variant="outlined" size="small" value={getValue('corporateName', 'CorporateName')} />
                                            </FormControl>
                                        </div>
                                        <div className="col-sm-6">
                                            <InputLabel>Religion </InputLabel>
                                            <FormControl className="W-100">
                                                <TextField variant="outlined" size="small" value={getValue('religion', 'Religion')} />
                                            </FormControl>
                                        </div>
                                    </div>
                                </div>
                                <div className="col-sm-3">
                                    <div className="row">
                                        <div className="col-sm-12">
                                            <InputLabel>Claim No. </InputLabel>
                                            <FormControl className="W-100">
                                                <TextField variant="outlined" size="small" value={formExtras.claimNo} onChange={(e) => setExtraValue('claimNo', e.target.value)} />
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
                                        <div className="col-sm-4">
                                            <InputLabel>Attender Type</InputLabel>
                                            <FormControl size="small" className="W-100">
                                                <Select labelId="SelectAttendentType" value={SelectAttendentType} onChange={(e) => setSelectAttendentType(e.target.value)} disabled={!hasFetchedPatient}>
                                                    <MenuItem value=""><em>None</em></MenuItem>
                                                    {GuardianRelationList.map((relation) => {
                                                        const value = relation.code || relation.Code || relation.name || relation.Name || relation.id || relation.Id;
                                                        return (
                                                            <MenuItem key={relation.id || relation.Id || value} value={value}>
                                                                {relation.name || relation.Name}
                                                            </MenuItem>
                                                        );
                                                    })}
                                                </Select>
                                            </FormControl>
                                        </div>
                                        <div className="col-sm-8">
                                            <InputLabel>Attender Name</InputLabel>
                                            <FormControl className="W-100">
                                                <TextField variant="outlined" size="small" value={formExtras.attenderName} onChange={(e) => setExtraValue('attenderName', e.target.value)} />
                                            </FormControl>
                                        </div>
                                    </div>
                                </div>
                                <div className="col-sm-4">
                                    <div className="row">
                                        <div className="col-sm-6">
                                            <InputLabel>Occupation </InputLabel>
                                            <FormControl className="W-100">
                                                <TextField variant="outlined" size="small" value={getValue('occupation', 'Occupation')} />
                                            </FormControl>
                                        </div>
                                        <div className="col-sm-6">
                                            <InputLabel>Martial </InputLabel>
                                            <FormControl className="W-100">
                                                <TextField variant="outlined" size="small" value={getValue('maritalStatus', 'MaritalStatus')} />
                                            </FormControl>
                                        </div>
                                    </div>
                                </div>
                                <div className="col-sm-3">
                                    <div className="row">
                                        <div className="col-sm-5">
                                            <InputLabel>Discharge </InputLabel>
                                            <FormControl className="W-100">
                                                <TextField variant="outlined" size="small" value={formExtras.dischargeStatus} onChange={(e) => setExtraValue('dischargeStatus', e.target.value)} />
                                            </FormControl>
                                        </div>
                                        <div className="col-sm-7">
                                            <InputLabel>Discharge Date</InputLabel>
                                            <FormControl className="W-100">
                                                <TextField variant="outlined" size="small" value={formExtras.dischargeDate} onChange={(e) => setExtraValue('dischargeDate', e.target.value)} />
                                            </FormControl>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="col-sm-12" style={{ marginTop: "10px" }}>
                            <div className="row">
                                <div className="col-sm-5">
                                    <div className="row">
                                        <div className="col-sm-7">
                                            <InputLabel>No. of Consultants</InputLabel>
                                            <FormControl size="small" className="W-100">
                                                <Select labelId="ConsultantCount" value={consultantCount} onChange={handleConsultantCountChange}>
                                                    {[2, 3, 4, 5].map((count) => (
                                                        <MenuItem key={count} value={count}>{count}</MenuItem>
                                                    ))}
                                                </Select>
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
                                        <div className="col-sm-7">
                                            <InputLabel>Consultant 1</InputLabel>
                                            <FormControl size="small" className="W-100">
                                                <Select labelId="SelectConsultantOneType" value={SelectConsultantOneType} onChange={handleConsultantOneChange}>
                                                    <MenuItem value=""><em>None</em></MenuItem>
                                                    {getConsultantOptions(SelectConsultantOneType).map((x) => (
                                                        <MenuItem key={x.code || x.Code} value={x.code || x.Code}>{x.name || x.Name || x.code || x.Code}</MenuItem>
                                                    ))}
                                                </Select>
                                            </FormControl>
                                        </div>
                                        <div className="col-sm-5">
                                            <InputLabel>Department</InputLabel>
                                            <FormControl className="W-100">
                                                <TextField variant="outlined" size="small" value={SelectDepartmentType || getValue('department', 'Department')} />
                                            </FormControl>
                                        </div>
                                    </div>
                                </div>
                                <div className="col-sm-4">
                                    <div className="row">
                                        <div className="col-sm-6">
                                            <InputLabel>Social Status </InputLabel>
                                            <FormControl className="W-100">
                                                <TextField variant="outlined" size="small" value={getValue('socialStatus', 'SocialStatus')} />
                                            </FormControl>
                                        </div>
                                        <div className="col-sm-6">
                                            <InputLabel>Education </InputLabel>
                                            <FormControl className="W-100">
                                                <TextField variant="outlined" size="small" value={getValue('education', 'Education')} />
                                            </FormControl>
                                        </div>
                                    </div>
                                </div>
                                <div className="col-sm-3">
                                    <div className="row">
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="col-sm-12" style={{ marginTop: "10px" }} >
                            <div className="row">
                                <div className="col-sm-5">
                                    <div className="row">
                                        <div className="col-sm-7">
                                            <InputLabel>Consultant 2</InputLabel>
                                            <FormControl size="small" className="W-100">
                                                <Select labelId="SelectConsultantTwoType" value={SelectConsultantTwoType} onChange={handleConsultantTwoChange}>
                                                    <MenuItem value=""><em>None</em></MenuItem>
                                                    {getConsultantOptions(SelectConsultantTwoType).map((x) => (
                                                        <MenuItem key={x.code || x.Code} value={x.code || x.Code}>{x.name || x.Name || x.code || x.Code}</MenuItem>
                                                    ))}
                                                </Select>
                                            </FormControl>
                                        </div>
                                        <div className="col-sm-5">
                                            <InputLabel>Department</InputLabel>
                                            <FormControl className="W-100">
                                                <TextField variant="outlined" size="small" value={SelectDepartmentTwoType} />
                                            </FormControl>
                                        </div>
                                    </div>
                                </div>
                                <div className="col-sm-4">
                                    <div className="row">
                                        <div className="col-sm-6">
                                            <InputLabel>Referral</InputLabel>
                                            <FormControl className="W-100">
                                                <TextField variant="outlined" size="small" value={getValue('referral', 'Referral')} />
                                            </FormControl>
                                        </div>
                                        <div className="col-sm-6">
                                            <InputLabel>Pro Name</InputLabel>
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
                            </div>
                        </div>
                        <div className="col-sm-12" style={{ marginTop: "10px", display: consultantCount > 2 ? undefined : "none" }}>
                            <div className="row" style={{ position: "relative" }}>
                                <div className="col-sm-5">
                                    {additionalConsultants.slice(0, Math.max(0, consultantCount - 2)).map((item, index) => (
                                        <div style={{ marginBottom: "10px" }} key={`additional-consultant-${index}`}>
                                            <div className="row">
                                                <div className="col-sm-7">
                                                    <InputLabel>{`Consultant ${index + 3}`}</InputLabel>
                                                <FormControl size="small" className="W-100">
                                                    <Select
                                                        labelId={`SelectConsultant${index + 3}Type`}
                                                        value={item.consultant}
                                                        onChange={(event) => handleAdditionalConsultantChange(index, event.target.value)}
                                                    >
                                                        <MenuItem value=""><em>None</em></MenuItem>
                                                        {getConsultantOptions(item.consultant).map((x) => (
                                                            <MenuItem key={x.code || x.Code} value={x.code || x.Code}>{x.name || x.Name || x.code || x.Code}</MenuItem>
                                                        ))}
                                                    </Select>
                                                </FormControl>
                                            </div>
                                            <div className="col-sm-5">
                                                <InputLabel>Department</InputLabel>
                                                <FormControl className="W-100">
                                                    <TextField variant="outlined" size="small" value={item.department} />
                                                </FormControl>
                                            </div>
                                        </div>
                                    </div>
                                    ))}
                                </div>
                                <div className="col-sm-7" style={{ position: "absolute", top: 0, right: 0 }}>
                                    <div className="row">
                                        <div className="col-sm-12">
                                            <InputLabel>Diagnosis</InputLabel>
                                            <FormControl className="W-100">
                                                <TextField variant="outlined" size="small" value={getValue('diagnosis', 'Diagnosis')} />
                                            </FormControl>
                                        </div>
                                    </div>
                                    <div className="row" style={{ marginTop: "10px" }}>
                                        <div className="col-sm-6">
                                            <InputLabel>Patient Category</InputLabel>
                                            <FormControl className="W-100">
                                                <TextField variant="outlined" size="small" value={getValue('patientCategory', 'PatientCategory')} />
                                            </FormControl>
                                        </div>
                                        <div className="col-sm-6">
                                            <InputLabel>Bill Type</InputLabel>
                                            <FormControl className="W-100">
                                                <TextField variant="outlined" size="small" value={billType || getValue('billType', 'BillType')} />
                                            </FormControl>
                                        </div>
                                    </div>
                                    <div className="row" style={{ marginTop: "10px" }}>
                                        <div className="col-sm-12">
                                            <InputLabel>Aadhar Card</InputLabel>
                                            <FormControl className="W-100">
                                                <TextField variant="outlined" size="small" value={getValue('aadharNo', 'AadharNo')} />
                                            </FormControl>
                                        </div>
                                    </div>
                                    <div className="row" style={{ marginTop: "10px" }}>
                                        <div className="col-sm-3">
                                            <InputLabel>Pkg (Y/N)</InputLabel>
                                            <FormControl size="small" className="W-100">
                                                <Select labelId="PkgFlag" value={pkgFlag} onChange={(e) => setPkgFlag(e.target.value)}>
                                                    <MenuItem value="No">No</MenuItem>
                                                    <MenuItem value="Yes">Yes</MenuItem>
                                                </Select>
                                            </FormControl>
                                        </div>
                                        <div className="col-sm-4">
                                            <Button disabled={!isPackageEnabled} onClick={handleOpen3} size="small" variant="contained" color="primary" style={{ width: "100%", marginTop: "20px" }}>Pkg Detail</Button>
                                        </div>
                                        <div className="col-sm-5">
                                            <Button disabled={!isPackageEnabled} onClick={handleOpen4} size="small" variant="contained" color="primary" style={{ width: "100%", marginTop: "20px" }}>Emp Details</Button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="col-sm-12" style={{ marginTop: "10px" }} >
                            <div className="row">
                                <div className="col-sm-5">
                                    <div className="row">
                                        <div className="col-sm-7">
                                            <InputLabel>Ward Name</InputLabel>
                                            <FormControl size="small" className="W-100">
                                                <Select labelId="SelectWardType" value={SelectWardType} onChange={handleWardChange}>
                                                    <MenuItem value=""><em>None</em></MenuItem>
                                                    {WardList.map((ward) => (
                                                        <MenuItem key={ward.code || ward.Code} value={ward.code || ward.Code}>{ward.name || ward.Name}</MenuItem>
                                                    ))}
                                                </Select>
                                            </FormControl>
                                        </div>
                                        <div className="col-sm-5">
                                            <InputLabel>Ward Type</InputLabel>
                                            <FormControl className="W-100">
                                                <TextField variant="outlined" size="small" value={wardType} />
                                            </FormControl>
                                        </div>
                                    </div>
                                </div>
                                <div className="col-sm-4" style={consultantCount > 2 ? { display: "none" } : {}}>
                                    <div className="row">
                                        <div className="col-sm-12">
                                            <InputLabel>Diagnosis</InputLabel>
                                            <FormControl className="W-100">
                                                <TextField variant="outlined" size="small" value={getValue('diagnosis', 'Diagnosis')} />
                                            </FormControl>
                                        </div>
                                    </div>
                                </div>
                                <div className="col-sm-3">
                                    <div className="row">
                                        
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="col-sm-12" style={{ marginTop: "10px" }} >
                            <div className="row">
                                <div className="col-sm-5">
                                    <div className="row">
                                        <div className="col-sm-2">
                                            <InputLabel>Bed No</InputLabel>
                                            <FormControl className="W-100">
                                                <TextField variant="outlined" size="small" value={bedNo} />
                                            </FormControl>
                                        </div>
                                        <div className="col-sm-5">
                                            <InputLabel>Floor Type</InputLabel>
                                            <FormControl className="W-100">
                                                <TextField variant="outlined" size="small" value={floorType} />
                                            </FormControl>
                                        </div>
                                        <div className="col-sm-5">
                                            <Button disabled={!hasFetchedPatient} onClick={handleAvailableBedsOpen} size="small" variant="contained" color="primary" style={{ width: "100%", marginTop: "20px" }}>Available Beds</Button>
                                            <Modal
                                                open={open2}
                                                onClose={handleClose2}
                                                aria-labelledby="modal-modal-title1"
                                                aria-describedby="modal-modal-description1"
                                            >
                                                <Box sx={GDstyle} className="ModelBoxx" style={{ padding: "15px;", height: "auto" }}>
                                                    <Typography id="modal-modal-title1" variant="h6" component="h2">
                                                        <h3 className="hd text-primary" style={{ marginTop: "10px", marginBottom: "10px", width: "100% !important" }}>
                                                            {SelectWardType ? (WardList.find((ward) => (ward.code || ward.Code) === SelectWardType)?.name || 'Selected Ward') : 'Available Beds'}
                                                        </h3>
                                                    </Typography>
                                                    <Divider style={{ border: "1px solid dimgray", marginTop: "5px" }} />
                                                    <Typography id="modal-modal-description1" sx={{ mt: 2 }}>
                                                        <div className="col-sm-12" style={{ height: "340px", overflowX: "hidden", overflowY: "scroll" }} >
                                                            <div className="row">
                                                                {Object.values(bedGroups).map((group) => (
                                                                    <div className="col-sm-12" key={`${group.wardName}-${group.floorNo}-${group.roomNo}`} style={{ marginBottom: "14px" }}>
                                                                        <div className="Room_Name">
                                                                            <h3 className="hd">{group.wardName} - Floor: {group.floorNo} - Room: {group.roomNo}</h3>
                                                                        </div>
                                                                        <div className="Bed_List">
                                                                            <ul>
                                                                                {group.beds.map((bed) => {
                                                                                    const code = bed.code || bed.Code || '';
                                                                                    const available = bed.isAvailable ?? bed.IsAvailable;
                                                                                    const selected = code === SelectedBedCode;
                                                                                    return (
                                                                                        <li key={code}>
                                                                                            <button
                                                                                                type="button"
                                                                                                disabled={!available}
                                                                                                onClick={() => handleBedSelection(bed)}
                                                                                                title={available ? 'Select bed' : 'Booked'}
                                                                                                style={{ border: "none", background: "transparent", padding: 0, cursor: available ? "pointer" : "not-allowed" }}
                                                                                            >
                                                                                                <span className={selected ? "text-warning" : available ? "text-success" : "text-danger"}><FaBed /></span>
                                                                                            </button>
                                                                                            <p>{bed.bedNo || bed.BedNo}</p>
                                                                                        </li>
                                                                                    );
                                                                                })}
                                                                            </ul>
                                                                        </div>
                                                                    </div>
                                                                ))}
                                                                {BedList.length === 0 && (
                                                                    <div className="col-sm-12">
                                                                        <p>No beds found for the selected ward.</p>
                                                                    </div>
                                                                )}
                                                            </div>                                                     
                                                        </div>
                                                        <Divider style={{ border: "1px solid dimgray", marginTop: "10px" }} />
                                                        <div className="col-sm-12" style={{ marginTop: "10px" }}>
                                                            <div className="row">
                                                                <div className="col-sm-2">
                                                                    <p><i className="text-warning"><FaSquareFull /></i> Selected</p>
                                                                </div>
                                                                <div className="col-sm-2">
                                                                    <p><i className="text-success"><FaSquareFull /></i> Available</p>
                                                                </div>
                                                                <div className="col-sm-2">
                                                                    <p><i className="text-danger"><FaSquareFull /></i> Booked</p>
                                                                </div>
                                                                <div className="col-sm-4">
                                                                    
                                                                </div>
                                                                <div className="col-sm-2">
                                                                    <Button onClick={handleClose2} size="small" variant="contained" color="error" startIcon={<FaRegWindowClose />}>Close</Button>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </Typography>
                                                </Box>
                                            </Modal>
                                        </div>
                                    </div>
                                </div>
                                <div className="col-sm-4" style={consultantCount > 2 ? { display: "none" } : {}}>
                                    <div className="row">
                                        <div className="col-sm-6">
                                            <InputLabel>Patient Category</InputLabel>
                                            <FormControl className="W-100">
                                                <TextField variant="outlined" size="small" value={getValue('patientCategory', 'PatientCategory')} />
                                            </FormControl>
                                        </div>
                                        <div className="col-sm-6">
                                            <InputLabel>Bill Type</InputLabel>
                                            <FormControl className="W-100">
                                                <TextField variant="outlined" size="small" value={billType || getValue('billType', 'BillType')} />
                                            </FormControl>
                                        </div>
                                    </div>
                                </div>
                                <div className="col-sm-3">
                                    <div className="row">
                                        
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="col-sm-12" style={{ marginTop: "10px" }} >
                            <div className="row">
                                <div className="col-sm-5">
                                    <div className="row">
                                        <div className="col-sm-7">
                                            <InputLabel>Company Name</InputLabel>
                                            <FormControl size="small" className="W-100">
                                                <Select labelId="SelectCompanyType" value={SelectCompanyType} onChange={handleCompanyChange}>
                                                    <MenuItem value=""><em>None</em></MenuItem>
                                                    {CompanyList.map((company) => {
                                                        const value = company.code || company.Code || company.id || company.Id;
                                                        return (
                                                            <MenuItem key={company.id || company.Id || value} value={value}>
                                                                {company.name || company.Name}
                                                            </MenuItem>
                                                        );
                                                    })}
                                                </Select>
                                            </FormControl>
                                        </div>
                                        <div className="col-sm-5">
                                            <InputLabel>Company Category</InputLabel>
                                            <FormControl className="W-100">
                                                <TextField variant="outlined" size="small" value={SelectCompanyCategoryType || getValue('companyCategory', 'CompanyCategory')} />
                                            </FormControl>
                                        </div>
                                    </div>
                                </div>
                                <div className="col-sm-4" style={consultantCount > 2 ? { display: "none" } : {}}>
                                    <div className="row">
                                        <div className="col-sm-12">
                                            <InputLabel>Aadhar Card</InputLabel>
                                            <FormControl className="W-100">
                                                <TextField variant="outlined" size="small" value={getValue('aadharNo', 'AadharNo')} />
                                            </FormControl>
                                        </div>
                                    </div>
                                </div>
                                <div className="col-sm-3">
                                    <div className="row">
                                        
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="col-sm-12" style={{ marginTop: "10px" }} >
                            <div className="row">
                                <div className="col-sm-5">
                                    <div className="row">
                                        <div className="col-sm-12">
                                            <InputLabel>Insurance Name</InputLabel>
                                            <FormControl size="small" className="W-100">
                                                <Select labelId="SelectInsuranceCompanyType" value={SelectInsuranceCompanyType} onChange={(e) => setSelectInsuranceCompanyType(e.target.value)}>
                                                    <MenuItem value=""><em>None</em></MenuItem>
                                                    <MenuItem value={1} selected>General</MenuItem>
                                                    <MenuItem value={2} selected>Aarogya Sri</MenuItem>
                                                </Select>
                                            </FormControl>
                                        </div>
                                    </div>
                                </div>
                                <div className="col-sm-4" style={consultantCount > 2 ? { display: "none" } : {}}>
                                    <div className="row">
                                        <div className="col-sm-3">
                                            <InputLabel>Pkg (Y/N)</InputLabel>
                                            <FormControl size="small" className="W-100">
                                                <Select labelId="PkgFlagInline" value={pkgFlag} onChange={(e) => setPkgFlag(e.target.value)}>
                                                    <MenuItem value="No">No</MenuItem>
                                                    <MenuItem value="Yes">Yes</MenuItem>
                                                </Select>
                                            </FormControl>
                                        </div>
                                        <div className="col-sm-4">
                                            <Button disabled={!isPackageEnabled} onClick={handleOpen3} size="small" variant="contained" color="primary" style={{ width: "100%", marginTop: "20px" }}>Pkg Detail</Button>
                                            <Modal
                                                open={open3}
                                                onClose={handleClose3}
                                                aria-labelledby="modal-modal-title1"
                                                aria-describedby="modal-modal-description1"
                                            >
                                                <Box sx={Packagestyle} className="ModelBoxx" style={{ padding: "15px;", height: "auto" }}>
                                                    <Typography id="modal-modal-title1" variant="h6" component="h2">
                                                        <h3 className="hd  text-primary" style={{ marginTop: "10px", marginBottom: "10px", width: "100% !important" }}>Package Particulars</h3>
                                                    </Typography>
                                                    <Divider style={{ border: "1px solid dimgray", marginTop: "5px" }} />
                                                    <Typography id="modal-modal-description1" sx={{ mt: 2 }}>
                                                        <div className="col-sm-12">
                                                            <div className="row">
                                                                <div className="col-sm-12">
                                                                    <InputLabel>Package Particulars</InputLabel>
                                                                    <FormControl size="small" className="W-100">
                                                                        <Select value={selectedPackageCode} onChange={(e) => handlePackageChange(e.target.value)}>
                                                                            <MenuItem value=""><em>None</em></MenuItem>
                                                                            {packageOptions.map((x) => {
                                                                                const code = x.code || x.Code;
                                                                                return <MenuItem key={code} value={code}>{x.name || x.Name}</MenuItem>;
                                                                            })}
                                                                        </Select>
                                                                    </FormControl>
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <div className="col-sm-12" style={{ marginTop: "15px" }}>
                                                            <div className="row">
                                                                <div className="col-sm-4">
                                                                    <InputLabel>Package Service Code</InputLabel>
                                                                    <FormControl className="W-100">
                                                                        <TextField variant="outlined" size="small" value={packageServiceCode} InputProps={{ readOnly: true }} />
                                                                    </FormControl>
                                                                </div>
                                                                <div className="col-sm-8">
                                                                    <InputLabel>Package Category</InputLabel>
                                                                    <FormControl size="small" className="W-100">
                                                                        <Select value={packageCategory} onChange={(e) => setPackageCategory(e.target.value)}>
                                                                            <MenuItem value=""><em>None</em></MenuItem>
                                                                            {[...new Set(packageOptions.map((x) => x.pkgCat || x.PkgCat).filter(Boolean))].map((pkgCat) => (
                                                                                <MenuItem key={pkgCat} value={pkgCat}>{pkgCat}</MenuItem>
                                                                            ))}
                                                                        </Select>
                                                                    </FormControl>
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <div className="col-sm-12" style={{ marginTop: "15px" }}>
                                                            <div className="row">
                                                                <div className="col-sm-4">
                                                                    <InputLabel>Package Amount</InputLabel>
                                                                    <FormControl className="W-100">
                                                                        <TextField variant="outlined" size="small" value={packageAmount} InputProps={{ readOnly: true }} />
                                                                    </FormControl>
                                                                </div>
                                                                <div className="col-sm-4">
                                                                    <InputLabel>Package From</InputLabel>
                                                                    <LocalizationProvider dateAdapter={AdapterDayjs}>
                                                                        <DemoContainer components={['DatePicker']}>
                                                                            <DatePicker value={formExtras.packageFrom} onChange={(value) => setExtraValue('packageFrom', value)} size="small" format="DD-MM-YYYY" />
                                                                        </DemoContainer>
                                                                    </LocalizationProvider>
                                                                </div>
                                                                <div className="col-sm-4">
                                                                    <InputLabel>Package To</InputLabel>
                                                                    <LocalizationProvider dateAdapter={AdapterDayjs}>
                                                                        <DemoContainer components={['DatePicker']}>
                                                                            <DatePicker value={formExtras.packageTo} onChange={(value) => setExtraValue('packageTo', value)} size="small" format="DD-MM-YYYY" />
                                                                        </DemoContainer>
                                                                    </LocalizationProvider>
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <div className="col-sm-12" style={{ marginTop: "15px" }}>
                                                            <div className="row">
                                                                <div className="col-sm-4">
                                                                    <InputLabel>Hosp Amt.</InputLabel>
                                                                    <FormControl className="W-100">
                                                                        <TextField variant="outlined" size="small" value={formExtras.packageHospAmount} onChange={(e) => setExtraValue('packageHospAmount', e.target.value)} />
                                                                    </FormControl>
                                                                </div>
                                                                <div className="col-sm-4">
                                                                    <InputLabel>Lab Amt.</InputLabel>
                                                                    <FormControl className="W-100">
                                                                        <TextField variant="outlined" size="small" value={formExtras.packageLabAmount} onChange={(e) => setExtraValue('packageLabAmount', e.target.value)} />
                                                                    </FormControl>
                                                                </div>
                                                                <div className="col-sm-4">
                                                                    <InputLabel>Pha Amt.</InputLabel>
                                                                    <FormControl className="W-100">
                                                                        <TextField variant="outlined" size="small" value={formExtras.packagePhaAmount} onChange={(e) => setExtraValue('packagePhaAmount', e.target.value)} />
                                                                    </FormControl>
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <Divider style={{ border: "1px solid dimgray", marginTop: "10px" }} />
                                                        <div className="col-sm-12 d-flex justify-content-end" style={{ marginTop: "10px" }}>
                                                            <Button onClick={handleClose3} size="small" variant="contained" color="error" startIcon={<FaRegWindowClose />}>Close</Button>
                                                        </div>
                                                    </Typography>
                                                </Box>
                                            </Modal>
                                        </div>
                                        <div className="col-sm-5">
                                            <Button disabled={!isPackageEnabled} onClick={handleOpen4} size="small" variant="contained" color="primary" style={{ width: "100%", marginTop: "20px" }}>Emp Details</Button>
                                            <Modal
                                                open={open4}
                                                onClose={handleClose4}
                                                aria-labelledby="modal-modal-title1"
                                                aria-describedby="modal-modal-description1"
                                            >
                                                <Box sx={Empstyle} className="ModelBoxx" style={{ padding: "15px;", height: "auto" }}>
                                                    <Typography id="modal-modal-title1" variant="h6" component="h2">
                                                        <h3 className="hd  text-primary" style={{ marginTop: "10px", marginBottom: "10px", width: "100% !important" }}>Employee Particulars</h3>
                                                    </Typography>
                                                    <Divider style={{ border: "1px solid dimgray", marginTop: "5px" }} />
                                                    <Typography id="modal-modal-description1" sx={{ mt: 2 }}>
                                                        <div className="col-sm-12">
                                                            <div className="row">
                                                                <div className="col-sm-4">
                                                                    <InputLabel>Employee Code</InputLabel>
                                                                    <FormControl className="W-100">
                                                                        <TextField variant="outlined" size="small" value={formExtras.employeeCode} onChange={(e) => setExtraValue('employeeCode', e.target.value)} />
                                                                    </FormControl>
                                                                </div>
                                                                <div className="col-sm-8">
                                                                    <InputLabel>WAP/Policy No.</InputLabel>
                                                                    <FormControl className="W-100">
                                                                        <TextField variant="outlined" size="small" value={formExtras.policyNo} onChange={(e) => setExtraValue('policyNo', e.target.value)} />
                                                                    </FormControl>
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <div className="col-sm-12" style={{ marginTop: "15px" }}>
                                                            <div className="row">
                                                                <div className="col-sm-12">
                                                                    <InputLabel>Employee Name</InputLabel>
                                                                    <FormControl className="W-100">
                                                                        <TextField variant="outlined" size="small" value={formExtras.employeeName} onChange={(e) => setExtraValue('employeeName', e.target.value)} />
                                                                    </FormControl>
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <div className="col-sm-12" style={{ marginTop: "15px" }}>
                                                            <div className="row">
                                                                <div className="col-sm-12">
                                                                    <InputLabel>Designation</InputLabel>
                                                                    <FormControl className="W-100">
                                                                        <TextField variant="outlined" size="small" value={formExtras.employeeDesignation} onChange={(e) => setExtraValue('employeeDesignation', e.target.value)} />
                                                                    </FormControl>
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <div className="col-sm-12" style={{ marginTop: "15px" }}>
                                                            <div className="row">
                                                                <div className="col-sm-12">
                                                                    <InputLabel>Relative Name</InputLabel>
                                                                    <FormControl className="W-100">
                                                                        <TextField variant="outlined" size="small" value={formExtras.relativeName} onChange={(e) => setExtraValue('relativeName', e.target.value)} />
                                                                    </FormControl>
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <div className="col-sm-12" style={{ marginTop: "15px" }}>
                                                            <div className="row">
                                                                <div className="col-sm-6">
                                                                    <InputLabel>RelationShip</InputLabel>
                                                                    <FormControl className="W-100">
                                                                        <TextField variant="outlined" size="small" value={formExtras.relationship} onChange={(e) => setExtraValue('relationship', e.target.value)} />
                                                                    </FormControl>
                                                                </div>
                                                                <div className="col-sm-6">
                                                                    <InputLabel>Est. Amt</InputLabel>
                                                                    <FormControl className="W-100">
                                                                        <TextField variant="outlined" size="small" value={formExtras.estimatedAmount} onChange={(e) => setExtraValue('estimatedAmount', e.target.value)} />
                                                                    </FormControl>
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <div className="col-sm-12" style={{ marginTop: "15px" }}>
                                                            <div className="row">
                                                                <div className="col-sm-6">
                                                                    <InputLabel>Medical Card No</InputLabel>
                                                                    <FormControl className="W-100">
                                                                        <TextField variant="outlined" size="small" value={formExtras.medicalCardNo} onChange={(e) => setExtraValue('medicalCardNo', e.target.value)} />
                                                                    </FormControl>
                                                                </div>
                                                                <div className="col-sm-6">
                                                                    <InputLabel>Referral No</InputLabel>
                                                                    <FormControl className="W-100">
                                                                        <TextField variant="outlined" size="small" value={formExtras.referralNo} onChange={(e) => setExtraValue('referralNo', e.target.value)} />
                                                                    </FormControl>
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <Divider style={{ border: "1px solid dimgray", marginTop: "10px" }} />
                                                        <div className="col-sm-12 d-flex justify-content-end" style={{ marginTop: "10px" }}>
                                                            <Button onClick={handleClose4} size="small" variant="contained" color="error" startIcon={<FaRegWindowClose />}>Close</Button>
                                                        </div>
                                                    </Typography>
                                                </Box>
                                            </Modal>
                                        </div>
                                    </div>
                                </div>
                                <div className="col-sm-3">
                                    <div className="row">
                                        
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="col-sm-12" style={{ marginTop: "10px", display: "none" }}>
                            <div className="row">
                                <div className="col-sm-5">
                                    <div className="row">
                                        <div className="col-sm-12">
                                            <InputLabel>Diagnosis</InputLabel>
                                            <FormControl className="W-100">
                                                <TextField variant="outlined" size="small" value={getValue('diagnosis', 'Diagnosis')} />
                                            </FormControl>
                                        </div>
                                    </div>
                                </div>
                                <div className="col-sm-3">
                                    <div className="row">
                                        <div className="col-sm-6">
                                            <InputLabel>Patient Category</InputLabel>
                                            <FormControl className="W-100">
                                                <TextField variant="outlined" size="small" value={getValue('patientCategory', 'PatientCategory')} />
                                            </FormControl>
                                        </div>
                                        <div className="col-sm-6">
                                            <InputLabel>Bill Type</InputLabel>
                                            <FormControl className="W-100">
                                                <TextField variant="outlined" size="small" value={billType || getValue('billType', 'BillType')} />
                                            </FormControl>
                                        </div>
                                    </div>
                                </div>
                                <div className="col-sm-3">
                                    <div className="row">
                                        <div className="col-sm-12">
                                            <InputLabel>Aadhar Card</InputLabel>
                                            <FormControl className="W-100">
                                                <TextField variant="outlined" size="small" value={getValue('aadharNo', 'AadharNo')} />
                                            </FormControl>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="col-sm-12" style={{ marginTop: "10px", display: "none" }}>
                            <div className="row">
                                <div className="col-sm-5">
                                    <div className="row">
                                        <div className="col-sm-3">
                                            <InputLabel>Pkg (Y/N)</InputLabel>
                                            <FormControl size="small" className="W-100">
                                                <Select labelId="PkgFlag" value={pkgFlag} onChange={(e) => setPkgFlag(e.target.value)}>
                                                    <MenuItem value="No">No</MenuItem>
                                                    <MenuItem value="Yes">Yes</MenuItem>
                                                </Select>
                                            </FormControl>
                                        </div>
                                        <div className="col-sm-4">
                                            <Button disabled={!isPackageEnabled} onClick={handleOpen3} size="small" variant="contained" color="primary" style={{ width: "100%", marginTop: "20px" }}>Pkg Detail</Button>
                                        </div>
                                        <div className="col-sm-5">
                                            <Button disabled={!isPackageEnabled} onClick={handleOpen4} size="small" variant="contained" color="primary" style={{ width: "100%", marginTop: "20px" }}>Emp Details</Button>
                                        </div>
                                    </div>
                                </div>
                                <div className="col-sm-7"></div>
                            </div>
                        </div>
                        </fieldset>
                        <Divider style={{ border: "1px solid dimgray", marginTop: "15px" }} />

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

                                        </div>
                                        <div className="col-sm-4">
                                            <Button onClick={handleNew} size="small" variant="contained" color="primary" style={{ width: "100%" }}>New</Button>
                                        </div>
                                        <div className="col-sm-4">
                                            <Button onClick={handleOpenCancelDialog} size="small" variant="contained" color="primary" style={{ width: "100%" }}>IP Cancel</Button>
                                        </div>
                                    </div>
                                </div>
                                <div className="col-sm-4">
                                    <div className="row">
                                        <div className="col-sm-2">
                                            
                                        </div>
                                        <div className="col-sm-5">
                                            <Button disabled={!isIpSaved} onClick={handleCaseSheetView} size="small" variant="contained" color="primary" style={{ width: "100%" }}>Case Sheet</Button>
                                        </div>
                                        <div className="col-sm-5">
                                            <Button disabled={!hasFetchedPatient || isIpSaved || isSaving} onClick={handleSave} size="small" variant="contained" color="primary" style={{ width: "100%" }}>{isSaving ? 'Saving...' : 'Save'}</Button>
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

export default IPCreate;
