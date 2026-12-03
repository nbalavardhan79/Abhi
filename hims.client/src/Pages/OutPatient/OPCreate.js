import { Link } from "react-router-dom";
import { useEffect, useState, useRef, useCallback } from "react";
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
import { BiSolidSave } from "react-icons/bi";
import { FaRegWindowClose } from "react-icons/fa";
import { Divider } from '@mui/material';
import Button from '@mui/material/Button';
import { DemoContainer } from '@mui/x-date-pickers/internals/demo';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import Autocomplete from '@mui/material/Autocomplete';
import axios from "axios";
import dayjs from "dayjs";
import Backdrop from '@mui/material/Backdrop';
import CircularProgress from '@mui/material/CircularProgress';
import CommonToast, { useCommonToast } from '../../Components/CommonToast';
import { jsPDF } from "jspdf";
import hospitalLogo from '../../Assets/Images/logo/logo.png';

const OPCreate = () => {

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
    const [openReceipt, setOpenReceipt] = useState(false);
    const [receiptPdfUrl, setReceiptPdfUrl] = useState('');
    const handleCloseReceipt = () => setOpenReceipt(false);
    const [openCardView, setOpenCardView] = useState(false);
    const [cardPdfUrl, setCardPdfUrl] = useState('');
    const handleCloseCardView = () => setOpenCardView(false);


    const elementRef = useRef(null);
    const toggleFullscreen = () => {
        if (!document.fullscreenElement) {
            elementRef.current.requestFullscreen().catch((err) => {
                console.error(`Error attempting to enable fullscreen: ${err.message}`);
            });
        } else {
            document.exitFullscreen();
        }
    };

    const [SelectUMR, setSelectUMR] = useState(null);
    const [UMRList, setUMRList] = useState([]);

    const [masters, setMasters] = useState({});
    const [mastersLoaded, setMastersLoaded] = useState(false);
    const [isMastersLoading, setIsMastersLoading] = useState(false);
    const [mastersLoadingText, setMastersLoadingText] = useState('Loading masters...');
    const [isReviewLoading, setIsReviewLoading] = useState(false);
    const [reviewLoadingText, setReviewLoadingText] = useState('Loading review details...');
    const [isSaving, setIsSaving] = useState(false);
    const [defaultRegFee, setDefaultRegFee] = useState(0);

    const { toastState, showToast, handleToastClose } = useCommonToast();
    const isMastersLoadingRef = useRef(false);
    const pendingSequenceWarningRef = useRef('');

    const [mode, setMode] = useState("NEW");
    const [isRegistration, setIsRegistration] = useState(true);
    const [isConsultation, setIsConsultation] = useState(false);
    const [isSaved, setIsSaved] = useState(false);
    const [isLockedAfterOPReview, setIsLockedAfterOPReview] = useState(false);
    const saveTriggeredByOPReviewRef = useRef(false);
    const [reviewMode, setReviewMode] = useState('');
    const [isReviewLoaded, setIsReviewLoaded] = useState(false);
    const [reviewCanSave, setReviewCanSave] = useState(true);
    const [reviewSourceOpNo, setReviewSourceOpNo] = useState('');
    const opNoInputRef = useRef(null);
    const ipNoInputRef = useRef(null);

    const handleModeChange = (type) => {
        if (isSaved) return;

        if (type === "NEW") {
            setMode("NEW");
            setIsRegistration(true);
            setIsConsultation(false);

            setSelectUMR(null);

            generateNumbers("REG");

        } else {
            setMode("OLD");
            setIsRegistration(true);
            setIsConsultation(true);

            setUmrNo('');
            loadRegisteredPatients();
        }
    };

    const handleRegistrationChange = (e) => {
        if (isSaved) return;
        const checked = !!e.target.checked;
        setIsRegistration(checked);
        setIsConsultation(!checked);

        if (checked) {
            if (!umrNo) generateNumbers("REG");
        } else {
            generateNumbers("CONSULTATION");
        }
    };

    const handleConsultationChange = (e) => {
        if (isSaved) return;

        const checked = !!e.target.checked;

        setIsConsultation(checked);
        setIsRegistration(!checked);

        if (checked) {
            generateNumbers("CONSULTATION");
        } else {
            if (!umrNo) generateNumbers("REG");
        }
    };

    const isNew = mode === "NEW";
    const isOld = mode === "OLD";
    const isOPReviewLoaded = reviewMode === 'OP' && isReviewLoaded;
    const isIPReviewLoaded = reviewMode === 'IP' && isReviewLoaded;
    const isReviewUiLocked = isLockedAfterOPReview || isIPReviewLoaded;

    const enableRegistration = isOld || isRegistration || isConsultation;
    const enableConsultation = isOld || isConsultation;
    const isRegistrationOnly = isNew && isRegistration && !isConsultation;

    const parseAmountValue = (value) => {
        const number = Number(String(value ?? '').replace(/,/g, '').trim());
        return Number.isNaN(number) ? 0 : number;
    };

    const validateBeforeSave = () => {
        const missing = [];

        if (mode === "OLD" && !SelectUMR && !isReviewLoaded) {
            missing.push('UMR No');
        }

        if (enableRegistration) {
            if (!SelectPrefixType) missing.push('Prefix');
            if (!patientName.trim()) missing.push('Patient Name');
            if ((Number(ageYears || 0) + Number(ageMonths || 0) + Number(ageDays || 0)) <= 0) missing.push('Age');
            if (!SelectGenderType) missing.push('Gender');
            if (!dob || !dayjs(dob).isValid()) missing.push('Date of Birth');
            if (!phoneNo || phoneNo.length !== 10) missing.push('Phone Number');
            if (!isReviewLoaded && (regFee === '' || regFee === null || regFee === undefined)) missing.push('Reg Fee');
            if (!address.trim()) missing.push('Area/Address');
        }

        if (enableConsultation) {
            if (!SelectConsultantType) missing.push('Consultant');
            if (!SelectDepartmentType) missing.push('Department');
            if (!SelectCompanyType) missing.push('Company');
            if (!companySerRate) missing.push('Patient Source');
            if (!isReviewLoaded && !SelectBillTypeType) missing.push('Bill Type');
        }

        if (missing.length) {
            showToast('Missing mandatory: ' + missing.join(', '), 'error');
            return false;
        }

        if (enableConsultation && isGynecologyDepartment(departmentName) && !isFemalePatient()) {
            warnGynecologySelection();
            return false;
        }

        const regFeeAmount = parseAmountValue(regFee);
        const enteredRegFeeAmount = Number(regCashAmount || 0) + Number(regCardAmount || 0) + Number(regUpiAmount || 0);
        if (enableRegistration && enableConsultation && regFeeAmount > 0 && enteredRegFeeAmount > regFeeAmount) {
            showToast('Registration fee payment cannot be more than Reg Fee.', 'error');
            return false;
        }

        return true;
    };

    const handleSaveButtonText = () => {
        if (isRegistration && !isConsultation) {
            return "Save";
        } else if (isConsultation) {
            return "Pay & Save";
        }
        return "Save";
    };

    const handleSaveClick = () => {
        if (reviewMode || isReviewLoaded) {
            handleSave();
            return;
        }

        if (isRegistration && !isConsultation) {
            if (parseAmountValue(regFee) > 0) {
                if (!validateBeforeSave()) return;
                setGrossAmount(parseAmountValue(regFee));
                setNetAmount(parseAmountValue(regFee));
                setDiscountPercent('');
                setDiscountAmount('');
                setOpen3(true);
                return;
            }

            handleSave();
            return;
        }

        if (isConsultation) {
            setOpen3(true);
        }
    };
    const handleSave = async () => {
        if (isReviewLoaded && !reviewCanSave) {
            showToast('Review visit limit reached for this consultant.', 'error');
            return;
        }

        if (!validateBeforeSave()) return;

        try {
            setIsSaving(true);
            const payload = buildPayload();

            const res = await axios.post('/api/OPRegistration/Save', payload);

            if (res.data?.opNo) {
                setOpNo(res.data.opNo);
            }
            setIsSaved(true);
            if (reviewMode === 'OP' && isReviewLoaded) {
                setIsLockedAfterOPReview(true);
            }
            showToast("Saved Successfully", "success");

            handleClose3();

            console.log("Response:", res.data);

        } catch (err) {
            console.error(err);
            const errors = err.response?.data?.errors;
            const modelMessages = errors
                ? Object.entries(errors)
                    .flatMap(([field, messages]) => (messages || []).map(message => `${field}: ${message}`))
                    .join(' ')
                : '';
            const message = modelMessages || err.response?.data?.message || err.response?.data?.title || err.message || "Save Failed";
            showToast(message, "error");
        } finally {
            setIsSaving(false);
        }
    };

    // wrapper used when OP Review triggers a save; mark intent so controls get locked after successful save
    const handleOPReviewSave = async () => {
        saveTriggeredByOPReviewRef.current = true;
        await handleSave();
    };

    const getMasterLabel = (list, key) => {
        if (!list || key === '' || key == null) return '';
        const found = list.find(x =>
            String(x.id) === String(key) ||
            String(x.code) === String(key)
        );
        return found?.name || found?.label || '';
    };

    const getMasterId = (list, value) => {
        if (!list || value == null || value === '') return '';
        const text = String(value).toLowerCase();
        const found = list.find(x =>
            String(x.id).toLowerCase() === text ||
            String(x.code || '').toLowerCase() === text ||
            String(x.name || '').toLowerCase() === text ||
            String(x.label || '').toLowerCase() === text ||
            String(x.shortName || '').toLowerCase() === text
        );
        return found?.id ?? found?.code ?? '';
    };

    const getCompanyOption = (value) => {
        if (value == null || value === '') return null;
        const text = String(value).trim().toLowerCase();
        return (masters.company || []).find(x =>
            String(x.code || '').trim().toLowerCase() === text ||
            String(x.id || '').trim().toLowerCase() === text ||
            String(x.name || '').trim().toLowerCase() === text ||
            String(x.label || '').trim().toLowerCase() === text
        ) || null;
    };

    const getAutoValue = (list, value) => {
        if (!list || !value) return null;
        const text = String(value).toLowerCase();
        const name = list.find(x => String(x.name || '').toLowerCase() === text || String(x.label || '').toLowerCase() === text);
        return name ? { label: name.name || name.label, Id: name.id } : { label: String(value), Id: String(value) };
    };

    const normalizeOpType = (value) => String(value || '').toLowerCase().replace(/[^a-z0-9]/g, '');

    const getOpTypeValue = (name) => {
        const expected = normalizeOpType(name);
        if (!expected) return '';

        const isMatch = (x, matcher) => {
            const values = [x.id, x.code, x.name, x.label, x.shortName].map(normalizeOpType).filter(Boolean);
            return values.some(matcher);
        };

        const exactMatch = (masters.opType || []).find(x => isMatch(x, value => value === expected));
        if (exactMatch) {
            return exactMatch.id ?? exactMatch.code ?? '';
        }

        const containsMatch = (masters.opType || []).find(x => isMatch(x, value => value.includes(expected)));
        if (containsMatch) {
            return containsMatch.id ?? containsMatch.code ?? '';
        }

        return '';
    };

    const getFirstOpTypeValue = (names) => {
        for (const name of names) {
            const value = getOpTypeValue(name);
            if (value) return value;
        }
        return '';
    };

    const getDefaultOpTypeValue = () => {
        if (reviewMode) {
            return reviewMode === 'IP'
                ? getFirstOpTypeValue(['IP Review', 'IPReview'])
                : getFirstOpTypeValue(['OP Review', 'Review', 'OPReview']);
        }

        if (mode === "OLD") {
            return getFirstOpTypeValue(['Old', 'Old Patient', 'OldPatient']);
        }

        return getFirstOpTypeValue(['New', 'New Patient', 'NewPatient']);
    };

    const setDefaultOpTypeIfFound = () => {
        const opTypeValue = getDefaultOpTypeValue();
        if (opTypeValue) {
            setSelectOPTypeType(opTypeValue);
        }
    };

    const numberToWords = (value) => {
        const amount = Math.round(Number(value || 0));
        if (amount === 0) return 'Zero';

        const ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
        const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

        const wordsBelowThousand = (num) => {
            let words = '';
            if (num >= 100) {
                words += ones[Math.floor(num / 100)] + ' Hundred ';
                num %= 100;
            }
            if (num >= 20) {
                words += tens[Math.floor(num / 10)] + ' ';
                num %= 10;
            }
            if (num > 0) words += ones[num] + ' ';
            return words.trim();
        };

        let num = amount;
        let words = '';
        if (num >= 10000000) {
            words += wordsBelowThousand(Math.floor(num / 10000000)) + ' Crore ';
            num %= 10000000;
        }
        if (num >= 100000) {
            words += wordsBelowThousand(Math.floor(num / 100000)) + ' Lakh ';
            num %= 100000;
        }
        if (num >= 1000) {
            words += wordsBelowThousand(Math.floor(num / 1000)) + ' Thousand ';
            num %= 1000;
        }
        if (num > 0) words += wordsBelowThousand(num);
        return words.trim();
    };

    const handleReceiptView = () => {
        const doc = new jsPDF({
            orientation: 'portrait',
            unit: 'pt',
            format: 'a4'
        });

        const pageWidth = doc.internal.pageSize.getWidth();
        const left = 45;
        const top = 45;
        const width = pageWidth - 90;
        const right = left + width;
        const receiptHeight = 330;
        const amount = Number(netAmount || grossAmount || regFee || 0);
        const consultName = getMasterLabel(masters.consultant, SelectConsultantType);
        const billTypeName = getMasterLabel(masters.billType, SelectBillTypeType);
        const payModeName = effectivePayModeName || ((billTypeName || '').toLowerCase() === 'credit' ? 'Credit' : 'Cash');
        const currentDate = dayjs();
        const ageText = ageYears > 0 ? `${ageYears} Year${ageYears > 1 ? 's' : ''}` : ageMonths > 0 ? `${ageMonths} Month${ageMonths > 1 ? 's' : ''}` : ageDays > 0 ? `${ageDays} Day${ageDays > 1 ? 's' : ''}` : '-';
        const genderName = getMasterLabel(masters.gender, SelectGenderType);

        doc.setFont('courier', 'normal');
        doc.setFontSize(9);
        doc.rect(left, top, width, receiptHeight);
        doc.line(left + 300, top, left + 300, top + 135);

        doc.addImage(hospitalLogo, 'PNG', left + 8, top + 12, 170, 65);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(7);
        doc.setTextColor(80, 80, 80);
        doc.text('MAHARAJAH\'S', left + 190, top + 22);
        doc.text('INSTITUTE OF', left + 190, top + 33);
        doc.text('MEDICAL', left + 190, top + 44);
        doc.text('SCIENCES', left + 190, top + 55);
        doc.setFontSize(6.5);
        doc.text('Healthcare with ethics and compassion.', left + 92, top + 76);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(7.5);
        doc.setTextColor(0, 0, 0);
        doc.text('JOHARAPURAM ROAD, KURNOOL, ANDHRA', left + 34, top + 83);
        doc.text('PRADESH,518002', left + 69, top + 95);
        doc.text('Phone No.:8374775867,', left + 60, top + 107);
        doc.text('08518223301,ashwinihospitalcamp@gmail.com', left + 19, top + 119);
        doc.setTextColor(0, 75, 170);
        doc.setFontSize(10);
        doc.text('CASH - O.P. FEE RECEIPT', left + 118, top + 132);

        doc.setTextColor(0, 0, 0);
        doc.setFont('courier', 'bold');
        doc.setFontSize(9);
        const infoX = left + 310;
        const valueX = left + 385;
        const infoRows = [
            ['OP No.', opNo || '-'],
            ['Date', currentDate.format('DD/MM/YYYY   HH:mm')],
            ['OP Name', patientName || '-'],
            ['Age & Sex', `${ageText || '-'} / ${genderName || '-'}`],
            ['UMR No.', umrNo || '-'],
            ['Department', departmentName || getMasterLabel(masters.department, SelectDepartmentType) || '-'],
            ['Valid Upto', validUpto ? dayjs(validUpto).format('DD/MM/YYYY') : '-']
        ];
        infoRows.forEach(([label, value], index) => {
            const y = top + 16 + (index * 19);
            doc.text(label, infoX, y);
            doc.text(':', valueX - 8, y);
            doc.text(String(value), valueX, y);
        });

        doc.line(left, top + 135, right, top + 135);
        doc.setFontSize(8);
        doc.text('Sponsor(Company) :', left + 14, top + 150);
        doc.setFont('courier', 'normal');
        doc.text(getMasterLabel(masters.company, SelectCompanyType) || 'General', left + 124, top + 150);
        doc.setFont('courier', 'bold');
        doc.text('Consultant Name :', left + 288, top + 150);
        doc.setFont('courier', 'normal');
        doc.text(consultName || '-', left + 400, top + 150);

        doc.line(left, top + 158, right, top + 158);
        doc.setTextColor(230, 0, 0);
        doc.setFont('courier', 'bold');
        doc.text('S No', left + 15, top + 174);
        doc.text('Service Name', left + 85, top + 174);
        doc.text('Charges', left + 200, top + 174);
        doc.text('Amount', right - 50, top + 174);
        doc.setTextColor(0, 0, 0);
        doc.line(left, top + 181, right, top + 181);
        doc.setFont('courier', 'bold');
        doc.text('1', left + 25, top + 197);
        doc.setFont('courier', 'normal');
        doc.text('Consultant', left + 105, top + 197);
        doc.text(enableConsultation ? 'Consultant Charges' : 'Registration Charges', left + 200, top + 197);
        doc.setFont('courier', 'bold');
        doc.text(amount.toFixed(2), right - 47, top + 197);

        doc.line(left, top + 205, right, top + 205);
        doc.text('Amount in Words :', left + 3, top + 222);
        doc.setFont('courier', 'normal');
        doc.text(`${numberToWords(amount)} Only`, left + 115, top + 222);
        doc.line(left, top + 228, right, top + 228);
        doc.setFont('courier', 'bold');
        doc.text('Pay Mode', left + 3, top + 248);
        doc.setFont('courier', 'normal');
        doc.text(`: ${payModeName || '-'}`, left + 78, top + 248);
        doc.setFont('courier', 'bold');
        doc.text('Prepared By', left + 3, top + 266);
        doc.setFont('courier', 'normal');
        doc.text(`: ${localStorage.getItem('userName') || localStorage.getItem('userId') || 'Admin'}`, left + 78, top + 266);
        doc.setFont('courier', 'bold');
        doc.text('Printed By', left + 3, top + 284);
        doc.setFont('courier', 'normal');
        doc.text(`: ${localStorage.getItem('userName') || localStorage.getItem('userId') || 'Admin'}`, left + 78, top + 284);
        doc.setFont('courier', 'bold');
        doc.text('Date & Time', left + 3, top + 302);
        doc.setFont('courier', 'normal');
        doc.text(`: ${currentDate.format('DD/MM/YYYY HH:mm:ss')}`, left + 78, top + 302);
        doc.text(umrNo || '', left + 300, top + 294);
        doc.setFont('courier', 'bold');
        doc.text('Authorised Signature', right - 160, top + 306);

        if (receiptPdfUrl) {
            URL.revokeObjectURL(receiptPdfUrl);
        }

        const blobUrl = URL.createObjectURL(doc.output('blob'));
        setReceiptPdfUrl(blobUrl);
        setOpenReceipt(true);
    };

    const drawHospitalHeader = (doc, left, top) => {
        doc.addImage(hospitalLogo, 'PNG', left, top + 4, 160, 58);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(6.5);
        doc.setTextColor(80, 80, 80);
        doc.text('Healthcare with ethics and compassion.', left + 75, top + 63);
        doc.setFontSize(7);
        doc.text('MAHARAJAH\'S', left + 178, top + 16);
        doc.text('INSTITUTE OF', left + 178, top + 27);
        doc.text('MEDICAL', left + 178, top + 38);
        doc.text('SCIENCES', left + 178, top + 49);
        doc.setTextColor(0, 0, 0);
    };

    const handleCardView = () => {
        const doc = new jsPDF({
            orientation: 'portrait',
            unit: 'pt',
            format: 'a4'
        });

        const left = 32;
        const top = 28;
        const width = 530;
        const right = left + width;
        const bottom = top + 720;
        const mid = left + 140;
        const headerBottom = top + 92;
        const titleBottom = top + 108;
        const patientBottom = top + 190;
        const currentDate = dayjs();
        const ageText = ageYears > 0 ? `${ageYears} Year${ageYears > 1 ? 's' : ''}` : ageMonths > 0 ? `${ageMonths} Month${ageMonths > 1 ? 's' : ''}` : ageDays > 0 ? `${ageDays} Day${ageDays > 1 ? 's' : ''}` : '-';
        const genderName = getMasterLabel(masters.gender, SelectGenderType);
        const consultName = getMasterLabel(masters.consultant, SelectConsultantType);
        const departmentText = departmentName || getMasterLabel(masters.department, SelectDepartmentType) || '-';

        doc.setFont('courier', 'normal');
        doc.setFontSize(8);
        doc.rect(left, top, width, bottom - top);
        doc.line(left, headerBottom, right, headerBottom);
        doc.line(left, titleBottom, right, titleBottom);
        doc.line(left, patientBottom, right, patientBottom);
        doc.line(mid, patientBottom, mid, bottom);
        doc.line(left + 290, top, left + 290, headerBottom);

        drawHospitalHeader(doc, left + 4, top + 6);

        doc.setFont('courier', 'bold');
        doc.setTextColor(180, 0, 0);
        doc.text(`Dr.${consultName || '-'}`, left + 300, top + 18);
        doc.setTextColor(0, 0, 0);
        doc.setFontSize(7);
        doc.text('Regd.No.:', left + 300, top + 52);
        doc.text('Phone No. :', left + 300, top + 66);
        doc.text('Timing: 24 HR', left + 300, top + 80);

        doc.setFontSize(9);
        doc.text('OUTPATIENT CARD', left + 205, top + 104);

        doc.setFontSize(8);
        doc.text('PT. Name', left + 8, top + 126);
        doc.text(':', left + 78, top + 126);
        doc.text(`${getMasterLabel(masters.prefix, SelectPrefixType) || ''} ${patientName || '-'}`, left + 90, top + 126);
        doc.text('Age/Sex', left + 8, top + 142);
        doc.text(':', left + 78, top + 142);
        doc.text(`${ageText || '-'} / ${genderName || '-'}`, left + 90, top + 142);
        doc.text('Parents', left + 8, top + 158);
        doc.text(':', left + 78, top + 158);
        doc.text(guardian || '-', left + 90, top + 158);
        doc.text('Address', left + 8, top + 174);
        doc.text(':', left + 78, top + 174);
        doc.text(address || '-', left + 90, top + 174, { maxWidth: 190 });
        doc.text('Op Type :', left + 190, top + 158);
        doc.text(getMasterLabel(masters.opType, SelectOPTypeType) || (isNew ? 'New' : 'Old'), left + 245, top + 158);

        doc.text('O.P. NO.', left + 315, top + 126);
        doc.text(':', left + 385, top + 126);
        doc.text(opNo || '-', left + 397, top + 126);
        doc.text('Date', left + 315, top + 142);
        doc.text(':', left + 385, top + 142);
        doc.text(`${currentDate.format('DD/MM/YYYY')}     ${currentDate.format('HH:mm')}`, left + 397, top + 142);
        doc.text('Dept.', left + 315, top + 158);
        doc.text(':', left + 385, top + 158);
        doc.text(departmentText, left + 397, top + 158, { maxWidth: 125 });
        doc.text('Unit No.', left + 315, top + 174);
        doc.text(':', left + 385, top + 174);
        doc.text('-', left + 397, top + 174);
        doc.text('Room No.', left + 438, top + 174);
        doc.text(':', left + 493, top + 174);
        doc.text('-', left + 503, top + 174);
        doc.text('Phone No.', left + 315, top + 188);
        doc.text(':', left + 385, top + 188);
        doc.text(phoneNo || '-', left + 397, top + 188);
        doc.setTextColor(180, 0, 0);
        doc.text('S.No :', left + 485, top + 188);
        doc.text(tokenNo ? String(tokenNo) : '-', left + 520, top + 188);
        doc.setTextColor(0, 0, 0);

        doc.setFont('courier', 'bold');
        doc.text('General Examination', left + 8, top + 208);
        doc.setFont('courier', 'normal');
        const vitalsRows = [
            ['P.R.', pulseRate, 'bpm'],
            ['B P', bp, 'mmHg'],
            ['TEMP.', temperature, ''],
            ['R R', respRate, 'bpm'],
            ['WT.', weight, 'Kgs'],
            ['HT.', height, 'cms'],
            ['P/A', '', '']
        ];
        vitalsRows.forEach(([label, value, unit], index) => {
            const y = top + 235 + (index * 24);
            doc.text(label, left + 8, y);
            doc.text(':', left + 45, y);
            doc.text(value ? String(value) : '', left + 58, y);
            doc.text(unit, left + 105, y);
        });

        doc.setFont('courier', 'bold');
        doc.text('Co-Morbid Conditions', left + 8, top + 390);
        doc.setFont('courier', 'normal');
        ['Br. Asthma', 'HTN', 'Epilepsy', 'COPD', 'Cardiac Illness', 'Thyroid', 'Drug Allergy', 'Any Surgery'].forEach((item, index) => {
            doc.text(item, left + 8, top + 410 + (index * 14));
        });
        doc.setFont('courier', 'bold');
        doc.text('Investigations', left + 8, top + 545);

        doc.text('Assessment Start Time :', mid + 6, top + 208);
        doc.text('Complaints :', mid + 6, top + 235);
        doc.text('Systemic Examination :', mid + 6, top + 390);
        doc.text('Medication Adviced :', mid + 6, top + 555);
        doc.setFont('courier', 'normal');
        doc.text('Rx.', mid + 6, top + 572);
        doc.setFont('courier', 'bold');
        doc.text('Provisional Diagnosis :', mid + 6, bottom - 18);
        doc.setFont('courier', 'normal');
        doc.text(diagnosis || '', mid + 120, bottom - 18, { maxWidth: 250 });
        doc.text('P.T.O', right - 20, bottom + 25);

        if (cardPdfUrl) {
            URL.revokeObjectURL(cardPdfUrl);
        }

        const blobUrl = URL.createObjectURL(doc.output('blob'));
        setCardPdfUrl(blobUrl);
        setOpenCardView(true);
    };

    const loadRegisteredPatients = async () => {
        try {
            const res = await axios.get('/api/OPRegistration/RegisteredPatients');
            setUMRList((res.data || []).map(x => ({
                label: x.label || `${x.umrNo || x.UMRNo || ''}, ${x.phoneNo || ''}, ${x.patientName || ''}`,
                Id: x.id,
                UMRNo: x.umrNo || x.UMRNo,
                PatientName: x.patientName,
                PhoneNo: x.phoneNo
            })));
            console.log(res);
        } catch (err) {
            console.error("Error loading registered patients:", err);
            showToast('Unable to load registered patients.', 'error');
        }
    };

    const populateRegisteredPatient = async (umr) => {
        if (!umr) return;

        try {
            const getId = (list, value) => {
                if (!list || value == null || value === '') return null;

                const str = String(value).toLowerCase();

                const found = list.find(x =>
                    String(x.id) === str ||
                    String(x.code || '').toLowerCase() === str ||
                    String(x.name || '').toLowerCase() === str ||
                    String(x.label || '').toLowerCase() === str ||
                    String(x.shortName || '').toLowerCase() === str   // ✅ ADD THIS
                );

                return found?.id ?? null;
            };

            // 🔥 Autocomplete mapper
            const getAutoObj = (list, value) => {
                if (!list || !value) return null;

                const found = list.find(x =>
                    String(x.name).toLowerCase() === String(value).toLowerCase()
                );

                return found
                    ? { label: found.name, Id: found.id }
                    : null;
            };

            const res = await axios.get('/api/OPRegistration/RegisteredPatient/' + encodeURIComponent(umr));
            const patient = res.data || {};

            console.log("Populating patient data:", patient);

            // ================= BASIC =================
            setUmrNo(patient.umrNo || umr);
            setPatientName(patient.patientName || '');
            setPhoneNo(patient.phoneNo || '');
            setEmergencyNo(patient.emergencyNo || '');
            setEmail(patient.email || '');
            setAadharNo(patient.aadharNo || '');
            setRefBy(patient.referral || '');
            setOldUHID(patient.umrNo || umr);

            // ================= DROPDOWNS =================
            setSelectPrefixType(getId(masters.prefix, patient.prefix));
            setSelectGenderType(getId(masters.gender, patient.gender));
            setSelectReligionType(getId(masters.religion, patient.religion));
            setSelectOccupationType(getId(masters.occupation, patient.occupation));
            setSelectEducationType(getId(masters.education, patient.education));
            setSelectBloodGroupType(getId(masters.bloodGroup, patient.bloodGroup));
            setSelectMartialType(getId(masters.maritalStatus, patient.marital));

            // ================= AUTOCOMPLETE =================
            setSelectVillage(getAutoObj(masters.village, patient.village));
            setSelectMandal(getAutoObj(masters.mandal, patient.mandal));
            setSelectDistrict(getAutoObj(masters.district, patient.district));
            setVillageState(patient.state);

            // ================= ADDRESS =================
            setAddress(patient.address || patient.area || '');

            // ================= AGE =================
            setAgeYears(
                patient.ageYears != null
                    ? String(patient.ageYears)
                    : (patient.age != null ? String(patient.age) : '')
            );
            setAgeMonths(patient.ageMonths != null ? String(patient.ageMonths) : '');
            setAgeDays(patient.ageDays != null ? String(patient.ageDays) : '');

            // ================= DOB =================
            setDob(patient.dob ? dayjs(patient.dob) : null);

        } catch (err) {
            console.error("Error loading registered patient:", err);
            showToast('Unable to load selected patient details.', 'error');
        }
    };

    useEffect(() => {
        if (mastersLoaded) return;
        setMastersLoaded(true);
        isMastersLoadingRef.current = true;
        setIsMastersLoading(true);
        setMastersLoadingText('Connecting to server...');

        setMastersLoadingText('Fetching master data...');
        axios.get("/api/OPRegistration/GetAllMasters")
            .then(res => {
                setMastersLoadingText('Processing master data...');
                setMasters(res.data);
                console.log(res.data);
            })
            .catch(err => {
                console.error("Error loading masters:", err);
                showToast('Unable to load master data. Please try again.', 'error');
            })
            .finally(() => {
                setTimeout(() => {
                    isMastersLoadingRef.current = false;
                    setIsMastersLoading(false);
                }, 250);
            });
    }, [mastersLoaded]);

    useEffect(() => {
        if (isMastersLoading) return;

        const pendingWarning = pendingSequenceWarningRef.current;
        if (!pendingWarning) return;

        pendingSequenceWarningRef.current = '';
        showToast(pendingWarning, 'warning');
    }, [isMastersLoading, showToast]);

    useEffect(() => {
        axios.get("/api/OPRegistration/RegistrationFee")
            .then(res => {
                const fee = res.data?.regFee ?? res.data?.RegFee ?? res.data?.REG_FEE ?? res.data?.REG_FEES;
                if (fee !== null && fee !== undefined && fee !== '') {
                    setRegFee(String(fee));
                    setDefaultRegFee(String(fee));
                }
            })
            .catch(err => {
                console.error("Error loading registration fee:", err);
            });
    }, []);

    const [genderOptions, setGenderOptions] = useState([]);
    const [isGenderDisabled, setIsGenderDisabled] = useState(false);

    const [tokenNo, setTokenNo] = useState('');
    const [shift, setShift] = useState('');

    const [villageState, setVillageState] = useState('');
    const [companySerRate, setCompanySerRate] = useState('');
    const [patientCategoryText, setPatientCategoryText] = useState('');

    const [dob, setDob] = useState(null);
    const [ageYears, setAgeYears] = useState('');
    const [ageMonths, setAgeMonths] = useState('');
    const [ageDays, setAgeDays] = useState('');

    useEffect(() => {
        const now = new Date();
        const hr = now.getHours();
        if (hr < 12) setShift('Morning');
        else if (hr < 17) setShift('After Noon');
        else setShift('Evening');
    }, []);

    useEffect(() => {
        setGenderOptions(masters.gender || []);
    }, [masters.gender]);

    useEffect(() => {
        if (!masters.opType) return;
        if (reviewMode) return;

        setDefaultOpTypeIfFound();
    }, [mode, isConsultation, masters.opType, reviewMode]);

    useEffect(() => {
        if (!reviewMode || !masters.opType) return;
        setDefaultOpTypeIfFound();
    }, [reviewMode, masters.opType]);

    const handlePrefixChange = (e) => {
        const prefixId = e.target.value;
        setSelectPrefixType(prefixId);

        const prefix = (masters.prefix || []).find(p => String(p.id) === String(prefixId));
        const mapping = (prefix?.genderMapping || '').toString().trim();
        const allGenders = masters.gender || [];

        if (!mapping) {
            setGenderOptions(allGenders);
            setIsGenderDisabled(false);
            return;
        }

        const mappedIds = mapping
            .split(',')
            .map(x => Number(x.trim()))
            .filter(x => !isNaN(x));

        const allowed = allGenders.filter(g => mappedIds.includes(Number(g.id)));

        if (allowed.length === 1) {
            setGenderOptions(allowed);
            setSelectGenderType(allowed[0].id);
            setIsGenderDisabled(true);
        } else if (allowed.length > 1) {
            setGenderOptions(allowed);
            setIsGenderDisabled(false);
            setSelectGenderType('');
        } else {
            setGenderOptions(allGenders);
            setIsGenderDisabled(false);
        }
    };

    const handleVillageChange = (e, val) => {
        setSelectVillage(val);

        const villageName = val?.label;
        if (!villageName) {
            setSelectMandal(null);
            setSelectDistrict(null);
            setVillageState('');
            return;
        }

        const map = (masters.villageMap || []).find(x => (x.village || '').toString().toLowerCase() === villageName.toString().toLowerCase());
        const mandalName = map?.mandal || '';
        const districtName = map?.district || '';
        const stateName = map?.state || '';

        const mandalOption = (masters.mandal || []).find(x => (x.name || '').toString().toLowerCase() === mandalName.toString().toLowerCase());
        const districtOption = (masters.district || []).find(x => (x.name || '').toString().toLowerCase() === districtName.toString().toLowerCase());

        setSelectMandal(mandalOption ? { label: mandalOption.name, Id: mandalOption.id } : (mandalName ? { label: mandalName, Id: 0 } : null));
        setSelectDistrict(districtOption ? { label: districtOption.name, Id: districtOption.id } : (districtName ? { label: districtName, Id: 0 } : null));
        setVillageState(stateName || '');
    };

    const syncAgeFromDob = (d) => {
        if (!d) {
            setAgeYears('');
            setAgeMonths('');
            setAgeDays('');
            return;
        }

        const birth = dayjs(d);
        const today = dayjs();
        if (!birth.isValid()) return;

        const years = Math.max(0, today.diff(birth, 'year'));
        const afterYears = birth.add(years, 'year');
        const months = Math.max(0, today.diff(afterYears, 'month'));
        const afterMonths = afterYears.add(months, 'month');
        const days = Math.max(0, today.diff(afterMonths, 'day'));

        if (years >= 1) {
            setAgeYears(String(years));
            setAgeMonths('0');
            setAgeDays('0');
            return;
        }

        if (months >= 1) {
            setAgeYears('0');
            setAgeMonths(String(months));
            setAgeDays(String(days));
            return;
        }

        const totalDays = Math.max(0, today.diff(birth, 'day'));
        setAgeYears('0');
        setAgeMonths('0');
        setAgeDays(String(totalDays));
    };

    const syncDobFromAge = (years, months, days) => {
        const y = Number(years || 0);
        const m = Number(months || 0);
        const d = Number(days || 0);

        const base = dayjs();
        let result = base.subtract(y, 'year').subtract(m, 'month').subtract(d, 'day');
        if (y > 0) result = result.month(0).date(1);
        else if (m > 0) result = result.date(1);

        setDob(result);
    };


    /* Registration DropDowns */
    const [SelectPrefixType, setSelectPrefixType] = useState('');
    const [SelectGenderType, setSelectGenderType] = useState('');
    const [SelectReligionType, setSelectReligionType] = useState('');
    const [SelectOccupationType, setSelectOccupationType] = useState('');
    const [SelectEducationType, setSelectEducationType] = useState('');
    const [SelectBloodGroupType, setSelectBloodGroupType] = useState('');
    const [SelectMartialType, setSelectMartialType] = useState('');
    const [SelectPaymodeTypeType, setSelectPaymodeTypeType] = useState('');
    const [SelectVillage, setSelectVillage] = useState(null);
    const [SelectMandal, setSelectMandal] = useState(null);
    const [SelectDistrict, setSelectDistrict] = useState(null);
    const [SelectStaffType, setSelectStaffType] = useState(2);
    const [SelectWorkCompanyType, setSelectWorkCompanyType] = useState('');
    const [SelectCompanyType, setSelectCompanyType] = useState('');
    const [SelectOPTypeType, setSelectOPTypeType] = useState('');
    const [SelectReferralByType, setSelectReferralByType] = useState('');
    const [SelectReferralTypeType, setSelectReferralTypeType] = useState('');
    const [SelectRelationType, setSelectRelationType] = useState('');
    const [SelectBillTypeType, setSelectBillTypeType] = useState('');
    const [SelectAuthorizedByType, setSelectAuthorizedByType] = useState('');
    const [SelectUPITypeType, setSelectUPITypeType] = useState('');
    const [validUpto, setValidUpto] = useState('');
    const [grossAmount, setGrossAmount] = useState(0);
    const [netAmount, setNetAmount] = useState(0);
    /* OutPatient DropDowns */
    const [SelectConsultantType, setSelectConsultantType] = useState('');
    const [SelectDepartmentType, setSelectDepartmentType] = useState('');
    const [departmentName, setDepartmentName] = useState('');


    const [umrNo, setUmrNo] = useState('');
    const [opNo, setOpNo] = useState('');
    const [patientName, setPatientName] = useState('');
    const [phoneNo, setPhoneNo] = useState('');
    const [emergencyNo, setEmergencyNo] = useState('');
    const [regFee, setRegFee] = useState(0);
    const [address, setAddress] = useState('');
    const [aadharNo, setAadharNo] = useState('');
    const [refBy, setRefBy] = useState('');
    const [oldUHID, setOldUHID] = useState('');
    const [email, setEmail] = useState('');
    const [diagnosis, setDiagnosis] = useState('');
    const [proName, setProName] = useState('');
    const [remarks, setRemarks] = useState('');
    const [guardian, setGuardian] = useState('');
    const [ipNo, setIpNo] = useState('');
    const [guardianAge, setGuardianAge] = useState('');
    const [guardianAgeUnit, setGuardianAgeUnit] = useState('');
    const [guardianGender, setGuardianGender] = useState('');
    const [guardianPhoneNo, setGuardianPhoneNo] = useState('');
    const [guardianAadharNo, setGuardianAadharNo] = useState('');
    const [guardianEducation, setGuardianEducation] = useState('');
    const [guardianOccupation, setGuardianOccupation] = useState('');
    const [guardianAddress, setGuardianAddress] = useState('');
    const [pulseRate, setPulseRate] = useState('');
    const [bp, setBp] = useState('');
    const [respRate, setRespRate] = useState('');
    const [spo2, setSpo2] = useState('');
    const [temperature, setTemperature] = useState('');
    const [weight, setWeight] = useState('');
    const [height, setHeight] = useState('');
    const [bmi, setBmi] = useState('');
    const [grbs, setGrbs] = useState('');

    const generateNumbers = useCallback(async (typeParam) => {
        try {
            const type = typeParam || (isConsultation ? "CONSULTATION" : "REG");
            const res = await axios.get('/api/OPRegistration/GenerateNumbers/' + type);
            const warning = res.data?.Warning || res.data?.warning;

            if (warning) {
                if (isMastersLoadingRef.current) {
                    pendingSequenceWarningRef.current = warning;
                } else {
                    showToast(warning, 'warning');
                }
            }

            if (String(type).toUpperCase() === 'REG') {

                setUmrNo(res.data?.UMRNo || res.data?.umrNo || '');
                setOpNo('');
            } else {
                setUmrNo(res.data?.UMRNo || res.data?.umrNo || '');
                setOpNo(res.data?.OPNo || res.data?.opNo || '');
            }

        } catch (err) {
            console.error("Error generating numbers:", err);
        }
    }, [isConsultation]);

    const isFemalePatient = () => {
        const gender = getMasterLabel(masters.gender, SelectGenderType);
        const normalizedGender = String(gender || '').trim().toUpperCase();
        return normalizedGender === 'F' || normalizedGender === 'FEMALE';
    };

    const isGynecologyDepartment = (departmentName) => {
        const normalizedDepartment = String(departmentName || '').trim().toUpperCase();
        return normalizedDepartment.includes('GYNA') || normalizedDepartment.includes('GYNE') || normalizedDepartment.includes('OBST');
    };

    const warnGynecologySelection = () => {
        showToast('Gynecology consultant can be selected only for female patients.', 'warning');
    };

    useEffect(() => {
        if (mode === "NEW") {
            generateNumbers("REG");
        }

    }, [mode, generateNumbers]);

    const handleConsultantChange = async (e) => {
        const code = e.target.value;
        setSelectConsultantType(code);

        if (!code) return;

        try {
            const res = await axios.get('/api/OPRegistration/DepartmentByConsultant/' + code);

            setSelectDepartmentType(res.data?.deptCode || '');
            setDepartmentName(res.data?.deptName || '');

            if (isGynecologyDepartment(res.data?.deptName) && !isFemalePatient()) {
                setSelectConsultantType('');
                setSelectDepartmentType('');
                setDepartmentName('');
                warnGynecologySelection();
                return;
            }

            const days = res.data?.validateDays || 0;
            const fee = res.data?.opFee || 0;

            const validDate = dayjs().add(days, 'day');
            setValidUpto(validDate.format("DD-MM-YYYY"));

            setGrossAmount(fee);
            setNetAmount(fee);

            const tokenRes = await axios.get('/api/OPRegistration/NextToken/' + code);
            const tok = tokenRes.data?.TokenNo ?? tokenRes.data?.tokenNo ?? null;
            setTokenNo(tok != null ? String(tok) : '');

        } catch (err) {
            console.error(err);
        }
    };

    const [discountPercent, setDiscountPercent] = useState('');
    const [discountAmount, setDiscountAmount] = useState('');
    const isDiscountEnabled = !!SelectAuthorizedByType;

    const [cashAmount, setCashAmount] = useState('');
    const [cardAmount, setCardAmount] = useState('');
    const [upiAmount, setUpiAmount] = useState('');
    const [bankNameText, setBankNameText] = useState('');
    const [transactionNo, setTransactionNo] = useState('');
    const [cardTransactionNo, setCardTransactionNo] = useState('');
    const [SelectRegBillTypeType, setSelectRegBillTypeType] = useState('');
    const [SelectRegPaymodeTypeType, setSelectRegPaymodeTypeType] = useState('');
    const [regCashAmount, setRegCashAmount] = useState('');
    const [regCardAmount, setRegCardAmount] = useState('');
    const [regUpiAmount, setRegUpiAmount] = useState('');
    const [regBankNameText, setRegBankNameText] = useState('');
    const [SelectRegUPITypeType, setSelectRegUPITypeType] = useState('');
    const [regTransactionNo, setRegTransactionNo] = useState('');
    const [regCardTransactionNo, setRegCardTransactionNo] = useState('');

    const normalizePaymentName = (value) => String(value || '').toLowerCase().replace(/[^a-z]/g, '');
    const selectedBillTypeName = (masters.billType || []).find(x => String(x.id) === String(SelectBillTypeType))?.name || '';
    const normalizedBillTypeName = normalizePaymentName(selectedBillTypeName);
    const isBillTypeCredit = normalizedBillTypeName === 'credit' || normalizedBillTypeName.includes('credit');
    const selectedRegBillTypeName = (masters.billType || []).find(x => String(x.id) === String(SelectRegBillTypeType))?.name || '';
    const normalizedRegBillTypeName = normalizePaymentName(selectedRegBillTypeName);
    const isRegBillTypeCredit = normalizedRegBillTypeName === 'credit' || normalizedRegBillTypeName.includes('credit');
    const registrationFeeAmount = parseAmountValue(regFee);
    const showRegFeeInPayment = enableRegistration && enableConsultation && registrationFeeAmount > 0;
    const totalGrossAmount = Number((Number(grossAmount || 0) + (showRegFeeInPayment ? registrationFeeAmount : 0)).toFixed(2));
    const totalPayableAmount = Number((Number(netAmount || 0) + (showRegFeeInPayment ? registrationFeeAmount : 0)).toFixed(2));
    const creditAmount = isBillTypeCredit ? Number(netAmount || 0) : 0;
    const opPaidAmount = Number((Number(cashAmount || 0) + Number(cardAmount || 0) + Number(upiAmount || 0)).toFixed(2));
    const regPaidAmount = Number((Number(regCashAmount || 0) + Number(regCardAmount || 0) + Number(regUpiAmount || 0)).toFixed(2));
    const opDueAmount = Math.max(0, Number((Number(netAmount || 0) - opPaidAmount).toFixed(2)));
    const regDueAmount = showRegFeeInPayment ? Math.max(0, Number((registrationFeeAmount - regPaidAmount).toFixed(2))) : 0;
    const dueAmount = Math.max(0, Number((opDueAmount + regDueAmount).toFixed(2)));

    const selectedPayModeName = (masters.payMode || []).find(x => String(x.id) === String(SelectPaymodeTypeType))?.name || '';
    const normalizedPayModeName = normalizePaymentName(selectedPayModeName);
    const isPayCard = normalizedPayModeName === 'card' || normalizedPayModeName.includes('card');
    const isPayUpi = normalizedPayModeName === 'upi' || normalizedPayModeName.includes('upi');
    const selectedRegPayModeName = (masters.payMode || []).find(x => String(x.id) === String(SelectRegPaymodeTypeType))?.name || '';
    const normalizedRegPayModeName = normalizePaymentName(selectedRegPayModeName);
    const isRegPayCard = normalizedRegPayModeName === 'card' || normalizedRegPayModeName.includes('card');
    const isRegPayUpi = normalizedRegPayModeName === 'upi' || normalizedRegPayModeName.includes('upi');
    const hasCashAmount = Number(cashAmount || 0) > 0;
    const hasCardAmount = Number(cardAmount || 0) > 0;
    const hasUpiAmount = Number(upiAmount || 0) > 0;
    const hasRegCashAmount = Number(regCashAmount || 0) > 0;
    const hasRegCardAmount = Number(regCardAmount || 0) > 0;
    const hasRegUpiAmount = Number(regUpiAmount || 0) > 0;
    const splitPayModeName = [
        hasCashAmount ? 'Cash' : '',
        hasCardAmount ? 'Card' : '',
        hasUpiAmount ? 'UPI' : '',
        opDueAmount > 0 ? 'Due' : ''
    ].filter(Boolean).join(' ');
    const regSplitPayModeName = [
        hasRegCashAmount ? 'Cash' : '',
        hasRegCardAmount ? 'Card' : '',
        hasRegUpiAmount ? 'UPI' : '',
        regDueAmount > 0 ? 'Due' : ''
    ].filter(Boolean).join(' ');
    const effectivePayModeName = isBillTypeCredit ? 'Credit' : (splitPayModeName || selectedPayModeName);
    const effectiveRegPayModeName = isRegBillTypeCredit ? 'Credit' : (regSplitPayModeName || selectedRegPayModeName);
    const payModeDropdownValue = effectivePayModeName || SelectPaymodeTypeType;
    const regPayModeDropdownValue = effectiveRegPayModeName || SelectRegPaymodeTypeType;
    const canEnterPaymentAmounts = !isBillTypeCredit;
    const canEnterRegPaymentAmounts = !isRegBillTypeCredit;
    const canEnterBankDetails = canEnterPaymentAmounts && (isPayCard || hasCardAmount);
    const canEnterUpiDetails = canEnterPaymentAmounts && (isPayUpi || hasUpiAmount);
    const canEnterRegBankDetails = canEnterRegPaymentAmounts && (isRegPayCard || hasRegCardAmount);
    const canEnterRegUpiDetails = canEnterRegPaymentAmounts && (isRegPayUpi || hasRegUpiAmount);

    const handleBillTypeChange = (e) => {
        const id = e.target.value;
        setSelectBillTypeType(id);

        const name = normalizePaymentName((masters.billType || []).find(x => String(x.id) === String(id))?.name);
        if (name === 'credit' || name.includes('credit')) {
            selectPayModeByName('credit');
            return;
        }

        if (name === 'cash' || name.includes('cash')) {
            selectPayModeByName('cash');
        }
    };

    const handleRegBillTypeChange = (e) => {
        const id = e.target.value;
        setSelectRegBillTypeType(id);

        const name = normalizePaymentName((masters.billType || []).find(x => String(x.id) === String(id))?.name);
        if (name === 'credit' || name.includes('credit')) {
            selectRegPayModeByName('credit');
            return;
        }

        if (name === 'cash' || name.includes('cash')) {
            selectRegPayModeByName('cash');
        }
    };

    const handlePayModeChange = (e) => {
        const id = e.target.value;
        if (!id || (masters.payMode || []).some(x => String(x.id) === String(id))) {
            setCashAmount('');
            setCardAmount('');
            setUpiAmount('');
            setBankNameText('');
            setSelectUPITypeType('');
            setTransactionNo('');
            setCardTransactionNo('');
        }
        setSelectPaymodeTypeType(id);
    };

    const handleRegPayModeChange = (e) => {
        const id = e.target.value;
        if (!id || (masters.payMode || []).some(x => String(x.id) === String(id))) {
            setRegCashAmount('');
            setRegCardAmount('');
            setRegUpiAmount('');
            setRegBankNameText('');
            setSelectRegUPITypeType('');
            setRegTransactionNo('');
            setRegCardTransactionNo('');
        }
        setSelectRegPaymodeTypeType(id);
    };

    const selectPayModeByName = (name) => {
        const expected = normalizePaymentName(name);
        const payMode = (masters.payMode || []).find(x => normalizePaymentName(x.name) === expected)
            || (masters.payMode || []).find(x => normalizePaymentName(x.name).includes(expected));
        setSelectPaymodeTypeType(payMode?.id || '');
    };

    const selectRegPayModeByName = (name) => {
        const expected = normalizePaymentName(name);
        const payMode = (masters.payMode || []).find(x => normalizePaymentName(x.name) === expected)
            || (masters.payMode || []).find(x => normalizePaymentName(x.name).includes(expected));
        setSelectRegPaymodeTypeType(payMode?.id || '');
    };

    const applyCompanyBilling = (companyCode) => {
        const company = (masters.company || []).find(c => String(c.code) === String(companyCode));
        const opcrf = normalizePaymentName(company?.opcrf || company?.OPCRF || company?.opCrf);

        if (opcrf === "c" || opcrf === "cash" || opcrf.includes("cash")) {
            const cash = (masters.billType || []).find(x => normalizePaymentName(x.name) === "cash")
                || (masters.billType || []).find(x => normalizePaymentName(x.name).includes("cash"));
            if (cash) {
                setSelectBillTypeType(cash.id);
                selectPayModeByName('cash');
            }
        }
        else if (opcrf === "r" || opcrf === "credit" || opcrf.includes("credit")) {
            const credit = (masters.billType || []).find(x => normalizePaymentName(x.name) === "credit")
                || (masters.billType || []).find(x => normalizePaymentName(x.name).includes("credit"));
            if (credit) {
                setSelectBillTypeType(credit.id);
                selectPayModeByName('credit');
            }
        }
    };

    useEffect(() => {
        if (!isBillTypeCredit) return;
        setCashAmount('');
        setCardAmount('');
        setUpiAmount('');
        setBankNameText('');
        setSelectUPITypeType('');
        setTransactionNo('');
        setCardTransactionNo('');
    }, [isBillTypeCredit]);

    useEffect(() => {
        if (!isRegBillTypeCredit) return;
        setRegCashAmount('');
        setRegCardAmount('');
        setRegUpiAmount('');
        setRegBankNameText('');
        setSelectRegUPITypeType('');
        setRegTransactionNo('');
        setRegCardTransactionNo('');
    }, [isRegBillTypeCredit]);

    const handleDiscountPercent = (value) => {
        const pct = Number(value || 0);
        setDiscountPercent(value);

        const disc = Math.min(Number(grossAmount || 0), Number(((grossAmount * pct) / 100).toFixed(2)));
        const validDisc = isNaN(disc) ? 0 : disc;
        setDiscountAmount(String(validDisc));
        setNetAmount(Number((Number(grossAmount || 0) - validDisc).toFixed(2)));
    };

    const handleDiscountAmount = (value) => {
        const entered = Number(value || 0);
        const amt = Math.min(Number(grossAmount || 0), isNaN(entered) ? 0 : entered);
        if (entered > Number(grossAmount || 0)) {
            showToast('Discount amount cannot be more than gross amount.', 'warning');
        }
        setDiscountAmount(String(amt));

        const pct = grossAmount > 0 ? Number(((amt / grossAmount) * 100).toFixed(2)) : 0;
        setDiscountPercent(String(isNaN(pct) ? 0 : pct));
        setNetAmount(Number((Number(grossAmount || 0) - amt).toFixed(2)));
    };

    const handlePaymentAmountChange = (type, value) => {
        const entered = Number(value || 0);
        const amount = isNaN(entered) ? 0 : entered;
        const currentCash = Number(cashAmount || 0);
        const currentCard = Number(cardAmount || 0);
        const currentUpi = Number(upiAmount || 0);
        const payable = Number(netAmount || 0);

        const otherPaid =
            type === 'cash' ? currentCard + currentUpi :
            type === 'card' ? currentCash + currentUpi :
            currentCash + currentCard;

        const maxAllowed = Math.max(0, Number((payable - otherPaid).toFixed(2)));
        const nextValue = amount > maxAllowed ? maxAllowed : amount;

        if (amount > maxAllowed) {
            showToast('Entered amount cannot be more than due amount.', 'warning');
        }

        const displayValue = value === '' ? '' : String(nextValue);
        if (type === 'cash') setCashAmount(displayValue);
        if (type === 'card') setCardAmount(displayValue);
        if (type === 'upi') setUpiAmount(displayValue);
    };

    const handleRegPaymentAmountChange = (type, value) => {
        const entered = Number(value || 0);
        const amount = isNaN(entered) ? 0 : entered;
        const currentCash = Number(regCashAmount || 0);
        const currentCard = Number(regCardAmount || 0);
        const currentUpi = Number(regUpiAmount || 0);
        const payable = Number(registrationFeeAmount || 0);

        const otherPaid =
            type === 'cash' ? currentCard + currentUpi :
            type === 'card' ? currentCash + currentUpi :
            currentCash + currentCard;

        const maxAllowed = Math.max(0, Number((payable - otherPaid).toFixed(2)));
        const nextValue = amount > maxAllowed ? maxAllowed : amount;

        if (amount > maxAllowed) {
            showToast('Entered registration fee amount cannot be more than due amount.', 'warning');
        }

        const displayValue = value === '' ? '' : String(nextValue);
        if (type === 'cash') setRegCashAmount(displayValue);
        if (type === 'card') setRegCardAmount(displayValue);
        if (type === 'upi') setRegUpiAmount(displayValue);
    };

    const handleCompanyChange = (e) => {
        const code = e.target.value;
        setSelectCompanyType(code);

        const company = getCompanyOption(code);

        setCompanySerRate(company?.serRate ? String(company.serRate) : '');
        setPatientCategoryText(company?.category ? String(company.category) : '');
        applyCompanyBilling(code);
    };

    const handleWorkCompanyChange = (e) => {
        const code = e.target.value;
        setSelectWorkCompanyType(code);
        applyCompanyBilling(code);
    };
    const [opDate] = useState(dayjs());


    const handleReferralChange = (e) => {
        const id = e.target.value;

        setSelectReferralByType(id);

        const ref = (masters.referral || []).find(
            x => String(x.id) === String(id)
        );

        if (ref) {
            console.log("Selected Referral:", ref);
            setSelectReferralTypeType(ref.typeName || ref.type || '');
        } else {
            setSelectReferralTypeType('');
        }
    };

    const handleNewRecord = () => {
        setMode("NEW");
        setIsRegistration(true);
        setIsConsultation(false);
        setIsSaved(false);
        setIsLockedAfterOPReview(false);
        setReviewMode('');
        setIsReviewLoaded(false);
        setReviewCanSave(true);
        setReviewSourceOpNo('');
        setOpen1(false);
        setOpen2(false);
        setOpen3(false);
        setSelectUMR(null);
        setSelectPrefixType('');
        setSelectGenderType('');
        setSelectReligionType('');
        setSelectOccupationType('');
        setSelectEducationType('');
        setSelectBloodGroupType('');
        setSelectMartialType('');
        setSelectPaymodeTypeType('');
        setSelectVillage(null);
        setSelectMandal(null);
        setSelectDistrict(null);
        setSelectStaffType(2);
        setSelectWorkCompanyType('');
        setSelectCompanyType('');
        setDefaultOpTypeIfFound();
        setSelectReferralByType('');
        setSelectReferralTypeType('');
        setSelectRelationType('');
        setSelectBillTypeType('');
        setSelectAuthorizedByType('');
        setSelectUPITypeType('');
        setValidUpto('');
        setGrossAmount(0);
        setNetAmount(0);
        setSelectConsultantType('');
        setSelectDepartmentType('');
        setDepartmentName('');
        setOpNo('');
        setPatientName('');
        setPhoneNo('');
        setEmergencyNo('');
        setRegFee(defaultRegFee);
        setAddress('');
        setAadharNo('');
        setRefBy('');
        setOldUHID('');
        setEmail('');
        setDiagnosis('');
        setProName('');
        setRemarks('');
        setGuardian('');
        setIpNo('');
        setGuardianAge('');
        setGuardianAgeUnit('');
        setGuardianGender('');
        setGuardianPhoneNo('');
        setGuardianAadharNo('');
        setGuardianEducation('');
        setGuardianOccupation('');
        setGuardianAddress('');
        setPulseRate('');
        setBp('');
        setRespRate('');
        setSpo2('');
        setTemperature('');
        setWeight('');
        setHeight('');
        setBmi('');
        setGrbs('');
        setTokenNo('');
        setVillageState('');
        setCompanySerRate('');
        setPatientCategoryText('');
        setDob(null);
        setAgeYears('');
        setAgeMonths('');
        setAgeDays('');
        setDiscountPercent('');
        setDiscountAmount('');
        setCashAmount('');
        setCardAmount('');
        setUpiAmount('');
        setBankNameText('');
        setTransactionNo('');
        setCardTransactionNo('');
        setSelectRegBillTypeType('');
        setSelectRegPaymodeTypeType('');
        setRegCashAmount('');
        setRegCardAmount('');
        setRegUpiAmount('');
        setRegBankNameText('');
        setSelectRegUPITypeType('');
        setRegTransactionNo('');
        setRegCardTransactionNo('');
        generateNumbers("REG");
    };

    const clearReviewFields = () => {
        setSelectUMR(null);
        setUmrNo('');
        setPatientName('');
        setSelectPrefixType('');
        setSelectGenderType('');
        setAgeYears('');
        setAgeMonths('');
        setAgeDays('');
        setDob(null);
        setPhoneNo('');
        setEmergencyNo('');
        setAddress('');
        setSelectVillage(null);
        setSelectMandal(null);
        setSelectDistrict(null);
        setVillageState('');
        setSelectReligionType('');
        setSelectOccupationType('');
        setSelectEducationType('');
        setSelectMartialType('');
        setEmail('');
        setAadharNo('');
        setSelectConsultantType('');
        setSelectDepartmentType('');
        setDepartmentName('');
        setSelectWorkCompanyType('');
        setSelectCompanyType('');
        setCompanySerRate('');
        setPatientCategoryText('');
        setValidUpto('');
        setDiagnosis('');
        setProName('');
        setRemarks('');
        setRefBy('');
        setSelectReferralByType('');
        setSelectReferralTypeType('');
        setGuardian('');
        setSelectRelationType('');
        setGuardianAge('');
        setGuardianAgeUnit('');
        setGuardianGender('');
        setGuardianPhoneNo('');
        setGuardianAadharNo('');
        setGuardianEducation('');
        setGuardianOccupation('');
        setGuardianAddress('');
        setPulseRate('');
        setBp('');
        setRespRate('');
        setSpo2('');
        setTemperature('');
        setWeight('');
        setHeight('');
        setBmi('');
        setGrbs('');
        setTokenNo('');
        setReviewAmountsZero();
    };

    const setReviewAmountsZero = () => {
        setGrossAmount(0);
        setNetAmount(0);
        setDiscountPercent('');
        setDiscountAmount('');
        setCashAmount('');
        setCardAmount('');
        setUpiAmount('');
        setBankNameText('');
        setTransactionNo('');
        setCardTransactionNo('');
        setSelectRegBillTypeType('');
        setSelectRegPaymodeTypeType('');
        setRegCashAmount('');
        setRegCardAmount('');
        setRegUpiAmount('');
        setRegBankNameText('');
        setSelectRegUPITypeType('');
        setRegTransactionNo('');
        setRegCardTransactionNo('');
    };

    const applyReviewRecord = (data, type) => {
        setMode("OLD");
        setIsRegistration(false);
        setIsConsultation(true);
        setIsSaved(true);
        setIsReviewLoaded(true);
        setReviewMode(type);
        setReviewCanSave(data.reviewAllowed !== false && data.ReviewAllowed !== false);
        setReviewSourceOpNo(type === 'OP' ? (data.opNo || data.OPNo || opNo || '') : '');

        setUmrNo(data.umrNo || data.UMRNo || data.umrNo || '');
        setOpNo(data.opNo || data.OPNo || (type === 'IP' ? '' : opNo));
        setIpNo(data.ipNo || data.IpNo || '');
        setPatientName(data.patientName || data.PatientName || '');
        setSelectPrefixType(getMasterId(masters.prefix, data.prefix || data.Prefix));
        setSelectGenderType(getMasterId(masters.gender, data.gender || data.Gender));
        setAgeYears(String(data.ageYears ?? data.AgeYears ?? data.age ?? data.Age ?? ''));
        setAgeMonths(String(data.ageMonths ?? data.AgeMonths ?? ''));
        setAgeDays(String(data.ageDays ?? data.AgeDays ?? ''));
        setDob(data.dob || data.Dob ? dayjs(data.dob || data.Dob) : null);
        setPhoneNo(data.phoneNo || data.PhoneNo || '');
        setEmergencyNo(data.emergencyNo || data.EmergencyNo || '');
        setAddress(data.address || data.Address || data.area || data.Area || '');
        setSelectVillage(getAutoValue(masters.village, data.village || data.Village));
        setSelectMandal(getAutoValue(masters.mandal, data.mandal || data.Mandal));
        setSelectDistrict(getAutoValue(masters.district, data.district || data.District));
        setVillageState(data.state || data.State || '');
        setSelectReligionType(getMasterId(masters.religion, data.religion || data.Religion));
        setSelectOccupationType(getMasterId(masters.occupation, data.occupation || data.Occupation));
        setSelectEducationType(getMasterId(masters.education, data.education || data.Education));
        setSelectMartialType(getMasterId(masters.maritalStatus, data.marital || data.Marital));
        setEmail(data.email || data.Email || '');
        setAadharNo(data.aadharNo || data.AadharNo || '');
        setSelectConsultantType(data.consultant || data.Consultant || '');
        setSelectDepartmentType(data.department || data.Department || '');
        setDepartmentName(data.departmentName || data.DepartmentName || '');
        const company = getCompanyOption(data.company || data.Company);
        const companyValue = company?.code ?? company?.id ?? '';
        setSelectWorkCompanyType(companyValue);
        setSelectCompanyType(companyValue);
        setCompanySerRate(company?.serRate ? String(company.serRate) : '');
        setPatientCategoryText(company?.category ? String(company.category) : '');
        const reviewOpType = type === 'IP'
            ? getFirstOpTypeValue(['IP Review', 'IPReview'])
            : getFirstOpTypeValue(['OP Review', 'Review', 'OPReview']);
        if (reviewOpType) {
            setSelectOPTypeType(reviewOpType);
        }
        setValidUpto(data.validUpto || data.ValidUpto ? dayjs(data.validUpto || data.ValidUpto).format("DD-MM-YYYY") : '');
        setDiagnosis(data.diagnosis || data.Diagnosis || '');
        setRemarks(data.remarks || data.Remarks || '');
        setRefBy(data.referral || data.Referral || '');
        setGuardian(data.guardian || data.Guardian || '');
        setSelectRelationType(getMasterId(masters.guardian, data.guardianRelation || data.GuardianRelation));
        setGuardianAge(String(data.guardianAge ?? data.GuardianAge ?? ''));
        setGuardianGender(data.guardianGender || data.GuardianGender || '');
        setGuardianPhoneNo(data.guardianPhone || data.GuardianPhone || '');
        setGuardianAadharNo(data.guardianAadhar || data.GuardianAadhar || '');
        setGuardianEducation(data.guardianEducation || data.GuardianEducation || '');
        setGuardianOccupation(data.guardianOccupation || data.GuardianOccupation || '');
        setGuardianAddress(data.guardianAddress || data.GuardianAddress || '');
        setPulseRate(String(data.pulse ?? data.Pulse ?? ''));
        setBp(data.bp || data.BP || '');
        setRespRate(String(data.respRate ?? data.RespRate ?? ''));
        setSpo2(String(data.spo2 ?? data.SPO2 ?? ''));
        setTemperature(String(data.temperature ?? data.Temperature ?? ''));
        setWeight(String(data.weight ?? data.Weight ?? ''));
        setHeight(String(data.height ?? data.Height ?? ''));
        setBmi(String(data.bmi ?? data.BMI ?? ''));
        setGrbs(String(data.grbs ?? data.GRBS ?? ''));
        setTokenNo('');
        setReviewAmountsZero();

        if (data.reviewAllowed === false || data.ReviewAllowed === false) {
            showToast('Review visit limit reached for this consultant.', 'error');
        }
    };

    const handleOPReviewClick = () => {
        setMode("OLD");
        setIsRegistration(false);
        setIsConsultation(true);
        setReviewMode('OP');
        setIsReviewLoaded(false);
        setIsSaved(true);
        setIsLockedAfterOPReview(false);
        setReviewCanSave(true);
        setReviewSourceOpNo('');
        clearReviewFields();
        setOpNo('');
        setIpNo('');
        const reviewOpType = getFirstOpTypeValue(['OP Review', 'Review', 'OPReview']);
        if (reviewOpType) {
            setSelectOPTypeType(reviewOpType);
        }
        setTimeout(() => opNoInputRef.current?.focus(), 0);
    };

    const handleIPReviewClick = () => {
        setMode("OLD");
        setIsRegistration(false);
        setIsConsultation(true);
        setReviewMode('IP');
        setIsReviewLoaded(false);
        setIsSaved(true);
        setIsLockedAfterOPReview(false);
        setReviewCanSave(true);
        setReviewSourceOpNo('');
        clearReviewFields();
        setOpNo('');
        setIpNo('');
        const reviewOpType = getFirstOpTypeValue(['IP Review', 'IPReview']);
        if (reviewOpType) {
            setSelectOPTypeType(reviewOpType);
        }
        setTimeout(() => ipNoInputRef.current?.focus(), 0);
    };

    const loadOPReview = async () => {
        if (!opNo) return;
        try {
            setIsReviewLoading(true);
            setReviewLoadingText('Loading OP review details...');
            const res = await axios.get('/api/OPRegistration/ReviewByOpNo/' + encodeURIComponent(opNo));
            applyReviewRecord(res.data || {}, 'OP');
        } catch (err) {
            setIsReviewLoaded(false);
            setReviewCanSave(false);
            showToast(err.response?.data?.message || 'Unable to load OP review details.', 'error');
        } finally {
            setIsReviewLoading(false);
        }
    };

    const loadIPReview = async () => {
        if (!ipNo) return;
        try {
            setIsReviewLoading(true);
            setReviewLoadingText('Loading IP review details...');
            const res = await axios.get('/api/OPRegistration/ReviewByIpNo', {
                params: { ipNo: ipNo.trim().replace(/^['"]|['"]$/g, '') }
            });
            applyReviewRecord(res.data || {}, 'IP');
        } catch (err) {
            showToast(err.response?.data?.message || 'Unable to load IP review details.', 'error');
        } finally {
            setIsReviewLoading(false);
        }
    };

    const getSaveButtonText = () => {
        if (reviewMode) return 'Save';
        if (isReviewLoaded) return 'Save';
        if (isRegistration && !isConsultation && parseAmountValue(regFee) > 0) return 'Pay & Save';
        if (isRegistration && !isConsultation) return 'Save';

        if (isConsultation) return 'Pay & Save';
        return 'Save';
    };

    const toNumberOrNull = (value) => {
        if (value === '' || value === null || value === undefined) return null;
        const number = Number(value);
        return Number.isNaN(number) ? null : number;
    };

    const toStringOrNull = (value) => {
        if (value === '' || value === null || value === undefined) return null;
        return String(value);
    };

    const toIsoDateOrNull = (value) => {
        if (!value) return null;
        if (dayjs.isDayjs(value)) return value.isValid() ? value.format("YYYY-MM-DD") : null;
        if (typeof value === 'string' && /^\d{2}-\d{2}-\d{4}$/.test(value)) {
            const [day, month, year] = value.split('-');
            return `${year}-${month}-${day}`;
        }

        const fallback = dayjs(value);
        return fallback.isValid() ? fallback.format("YYYY-MM-DD") : null;
    };

    const buildPayload = () => {
        const getLabel = (list, key) => {
            if (!list || key === '' || key == null) return null;
            const found = list.find(x =>
                String(x.id) === String(key) ||
                String(x.code) === String(key)
            );
            console.log(found);
            return found?.name || null;
        };

        const effectiveOpType = SelectOPTypeType || getDefaultOpTypeValue();
        const registrationPayMode = showRegFeeInPayment ? effectiveRegPayModeName : effectivePayModeName;
        const registrationBankName = showRegFeeInPayment ? regBankNameText : bankNameText;
        const registrationTransactionNo = showRegFeeInPayment
            ? (regCardTransactionNo || regTransactionNo)
            : (cardTransactionNo || transactionNo);

        const getGenderShortName = (genderId) => {
            const gender = (masters.gender || []).find(x => String(x.id) === String(genderId));
            return gender?.shortName || null;
        };

        return {
            Mode: mode,
            IsRegistration: enableRegistration,
            IsConsultation: enableConsultation,

            // ================= REGISTRATION =================
            UMR_NO: umrNo,
            PR_NAME: patientName,
            PR_SEX: getGenderShortName(SelectGenderType),
            PR_AGE: Number(ageYears || 0),
            PR_DMY: ageDays > 0 ? "Days" : ageMonths > 0 ? "Months" : "Years",
            PR_DOB: toIsoDateOrNull(dob),
            PR_TELPH: phoneNo,
            PR_TELPH2: emergencyNo,
            PR_PREFIX: getLabel(masters.prefix, SelectPrefixType),
            PR_RELIGION: getLabel(masters.religion, SelectReligionType),
            BLD_GRP: getLabel(masters.bloodGroup, SelectBloodGroupType),
            PR_OCC: getLabel(masters.occupation, SelectOccupationType),
            PR_QLFY: getLabel(masters.education, SelectEducationType),
            PR_MARITAL: getLabel(masters.maritalStatus, SelectMartialType),
            PR_EMAIL: email,
            AADHAR_NO: aadharNo,
            PR_SOURCE: "Reg",
            PR_AREA: address,
            PR_ADD1: SelectVillage?.label,
            PR_ADD2: SelectMandal?.label,
            PR_ADD3: SelectDistrict?.label,
            PR_ADD4: villageState,
            COMP_REF: getLabel(masters.company, SelectWorkCompanyType),
            PR_FEE: Number(regFee || 0),
            BILL_TYPE: getLabel(masters.billType, SelectBillTypeType),
            PAY_MODE: isConsultation ? effectivePayModeName : registrationPayMode,
            BANK_NAME: toStringOrNull(isConsultation ? bankNameText : registrationBankName),
            CHQ_NO: toStringOrNull(isConsultation ? (cardTransactionNo || transactionNo) : registrationTransactionNo),
            RECD_CASH: Number(cashAmount || 0),
            RECD_CARD: Number(cardAmount || 0),
            OP_UPI: Number(upiAmount || 0),
            REG_BILL_TYPE: showRegFeeInPayment ? getLabel(masters.billType, SelectRegBillTypeType) : getLabel(masters.billType, SelectBillTypeType),
            REG_PAY_MODE: registrationPayMode,
            REG_BANK_NAME: toStringOrNull(registrationBankName),
            REG_CHQ_NO: toStringOrNull(registrationTransactionNo),
            REG_CARD_TRANSACTION_NO: toStringOrNull(showRegFeeInPayment ? regCardTransactionNo : cardTransactionNo),
            REG_UPI_TRANSACTION_NO: toStringOrNull(showRegFeeInPayment ? regTransactionNo : transactionNo),
            REG_RECD_CASH: showRegFeeInPayment ? Number(regCashAmount || 0) : Number(cashAmount || 0),
            REG_RECD_CARD: showRegFeeInPayment ? Number(regCardAmount || 0) : Number(cardAmount || 0),
            REG_UPI: showRegFeeInPayment ? Number(regUpiAmount || 0) : Number(upiAmount || 0),
            GROSS_AMOUNT: isConsultation ? totalGrossAmount : Number(grossAmount || regFee || 0),
            DISCOUNT_PERCENT: Number(discountPercent || 0),
            DISCOUNT_AMOUNT: Number(discountAmount || 0),
            NET_AMOUNT: isConsultation ? totalPayableAmount : Number(netAmount || regFee || 0),
            AGE_YEARS: Number(ageYears || 0),
            AGE_MONTHS: Number(ageMonths || 0),
            AGE_DAYS: Number(ageDays || 0),
            PR_REFERAL: refBy,
            STAFF_YN: SelectStaffType === 1 ? "Yes" : "No",
            ...(isConsultation && {
                OP_NO: opNo,
                REVIEW_OP_NO: reviewSourceOpNo || (reviewMode === 'OP' ? opNo : null),
                OP_CONDOC: SelectConsultantType,
                OP_DEPT: SelectDepartmentType,
                OP_TYPE: isReviewLoaded ? (reviewMode === 'IP' ? 'IP Review' : 'Review') : getLabel(masters.opType, effectiveOpType),
                TOKEN_NO: Number(tokenNo || 0),
                SHIFT: shift,
                BILL_TYPE: getLabel(masters.billType, SelectBillTypeType),
                PAY_MODE: effectivePayModeName,
                BANK_NAME: toStringOrNull(bankNameText),
                CHQ_NO: toStringOrNull(cardTransactionNo || transactionNo),
                CARD_TRANSACTION_NO: toStringOrNull(cardTransactionNo),
                UPI_TRANSACTION_NO: toStringOrNull(transactionNo),
                OP_COMPREF: SelectCompanyType,
                OP_PATCAT: companySerRate,
                RECD_CASH: Number(cashAmount || 0),
                RECD_CARD: Number(cardAmount || 0),
                OP_UPI: Number(upiAmount || 0),

                OP_FEE: Number(grossAmount || 0),
                GROSS_AMOUNT: totalGrossAmount,
                DISCOUNT_PERCENT: Number(discountPercent || 0),
                DISCOUNT_AMOUNT: Number(discountAmount || 0),
                NET_AMOUNT: totalPayableAmount,

                DIAGNOSIS: toStringOrNull(diagnosis),
                PRO_NAME: toStringOrNull(proName),
                REMARKS: toStringOrNull(remarks),

                REFERRAL: toStringOrNull(getLabel(masters.referral, SelectReferralByType)),
                REF_TYPE: toStringOrNull(SelectReferralTypeType),
                IP_NO: toStringOrNull(ipNo),

                VAL_DT: toIsoDateOrNull(validUpto),
                OP_DT: toIsoDateOrNull(opDate),

                AUTHORIZED_BY: toStringOrNull(SelectAuthorizedByType),

                // ================= GUARDIAN =================
                GUARDIAN_NAME: toStringOrNull(guardian),
                GUARDIAN_RELATION: toStringOrNull(getLabel(masters.guardian, SelectRelationType)),
                GUARDIAN_AGE: toNumberOrNull(guardianAge),
                GUARDIAN_AGE_UNIT: toStringOrNull(guardianAgeUnit),
                GUARDIAN_GENDER: toStringOrNull(guardianGender),
                GUARDIAN_PHONE: toStringOrNull(guardianPhoneNo),
                GUARDIAN_AADHAR: toStringOrNull(guardianAadharNo),
                GUARDIAN_EDUCATION: toStringOrNull(guardianEducation),
                GUARDIAN_OCCUPATION: toStringOrNull(guardianOccupation),
                GUARDIAN_ADDRESS: toStringOrNull(guardianAddress),

                // ================= VITALS =================
                PULSE: toNumberOrNull(pulseRate),
                BP: toStringOrNull(bp),
                RESP_RATE: toNumberOrNull(respRate),
                SPO2: toNumberOrNull(spo2),
                TEMPERATURE: toNumberOrNull(temperature),
                WEIGHT: toNumberOrNull(weight),
                HEIGHT: toNumberOrNull(height),
                BMI: toNumberOrNull(bmi),
                GRBS: toNumberOrNull(grbs),
            }),          
            // ================= SYSTEM =================
            COMP_ID: localStorage.getItem("compId"),
            USER_ID: localStorage.getItem("userId"),
            USER_GS: localStorage.getItem("userGs"),
             G_MODE: "1"
        };
    };

    const renderPaySaveModal = () => (
        <Modal
            open={open3}
            onClose={handleClose3}
            aria-labelledby="modal-modal-title1"
            aria-describedby="modal-modal-description1">
            <Box sx={SPstyle} className="ModelBoxx" style={{ padding: "15px;", height: "auto" }}>
                <Typography id="modal-modal-title1" variant="h6" component="h2">
                    <h3 className="hd  text-primary" style={{ marginTop: "10px", marginBottom: "10px", width: "100% !important" }}>Pay & Save</h3>
                </Typography>
                <Divider style={{ border: "1px solid dimgray", marginTop: "5px" }} />
                <Typography id="modal-modal-description1" sx={{ mt: 2 }}>
                    <div className="col-sm-12">
                        <div className="row">
                            <div className="col-sm-2"><b>Grand Total :</b></div>
                            <div className="col-sm-2"><b>Gross Amount :</b></div>
                            <div className="col-sm-2"><b>Disc Amount :</b></div>
                            <div className="col-sm-2"><b>Net Amount :</b></div>
                            <div className="col-sm-2"><b className="text-danger">Due Amount :</b></div>
                            <div className="col-sm-2"><b>Credit Amount :</b></div>
                        </div>
                        <div className="row" style={{ marginTop: "8px" }}>
                            <div className="col-sm-2">{totalPayableAmount}</div>
                            <div className="col-sm-2">{totalGrossAmount}</div>
                            <div className="col-sm-2">{discountAmount || 0}</div>
                            <div className="col-sm-2">{totalPayableAmount}</div>
                            <div className="col-sm-2" style={{ color: "red", fontWeight: "bold" }}>{dueAmount}</div>
                            <div className="col-sm-2">{creditAmount}</div>
                        </div>
                        {showRegFeeInPayment && (
                            <div className="row" style={{ marginTop: "10px", color: "#b00020" }}>
                                <div className="col-sm-2"><b>Reg Fee :</b></div>
                                <div className="col-sm-2"><b>{registrationFeeAmount}</b></div>
                                <div className="col-sm-2"><b>Reg Due :</b></div>
                                <div className="col-sm-2"><b>{regDueAmount}</b></div>
                                <div className="col-sm-4"></div>
                            </div>
                        )}
                    </div>
                    {showRegFeeInPayment && (
                        <>
                            <div className="col-sm-12" style={{ marginTop: "20px" }}>
                                <h3 className="hd text-primary" style={{ marginTop: "0px", marginBottom: "8px", width: "100% !important" }}>Registration Fee Payment</h3>
                                <div className="row">
                                    <div className="col-sm-2">
                                        <InputLabel>Bill Type</InputLabel>
                                        <FormControl size="small" className="W-100">
                                            <Select labelId="SelectRegBillTypeType" value={SelectRegBillTypeType} onChange={handleRegBillTypeChange}>
                                                <MenuItem value=""><em>None</em></MenuItem>
                                                {masters.billType?.map(x => (<MenuItem key={x.id} value={x.id}>{x.name}</MenuItem>))}
                                            </Select>
                                        </FormControl>
                                    </div>
                                    <div className="col-sm-2">
                                        <InputLabel>Paymode Type</InputLabel>
                                        <FormControl size="small" className="W-100">
                                            <Select labelId="SelectRegPaymodeTypeType" value={regPayModeDropdownValue} onChange={handleRegPayModeChange}>
                                                <MenuItem value=""><em>None</em></MenuItem>
                                                {effectiveRegPayModeName && !(masters.payMode || []).some(x => String(x.id) === String(effectiveRegPayModeName)) && (
                                                    <MenuItem value={effectiveRegPayModeName}>{effectiveRegPayModeName}</MenuItem>
                                                )}
                                                {(masters.payMode || []).map(x => (<MenuItem key={x.id} value={x.id}>{x.name}</MenuItem>))}
                                            </Select>
                                        </FormControl>
                                    </div>
                                    <div className="col-sm-2">
                                        <InputLabel>Cash Amount</InputLabel>
                                        <FormControl className="W-100">
                                            <TextField variant="outlined" size="small" value={regCashAmount} onChange={(e) => handleRegPaymentAmountChange('cash', e.target.value)} disabled={!canEnterRegPaymentAmounts} />
                                        </FormControl>
                                    </div>
                                    <div className="col-sm-2">
                                        <InputLabel>Card Amount</InputLabel>
                                        <FormControl className="W-100">
                                            <TextField variant="outlined" size="small" value={regCardAmount} onChange={(e) => handleRegPaymentAmountChange('card', e.target.value)} disabled={!canEnterRegPaymentAmounts} />
                                        </FormControl>
                                    </div>
                                    <div className="col-sm-2">
                                        <InputLabel>UPI Amount</InputLabel>
                                        <FormControl className="W-100">
                                            <TextField variant="outlined" size="small" value={regUpiAmount} onChange={(e) => handleRegPaymentAmountChange('upi', e.target.value)} disabled={!canEnterRegPaymentAmounts} />
                                        </FormControl>
                                    </div>
                                    <div className="col-sm-2">
                                        <InputLabel>Due Amount</InputLabel>
                                        <FormControl className="W-100">
                                            <TextField variant="outlined" size="small" value={regDueAmount} disabled />
                                        </FormControl>
                                    </div>
                                </div>
                            </div>
                            <div className="col-sm-12" style={{ marginTop: "15px" }}>
                                <div className="row">
                                    <div className="col-sm-3">
                                        <InputLabel>Bank Name</InputLabel>
                                        <FormControl className="W-100">
                                            <TextField variant="outlined" size="small" value={regBankNameText} onChange={(e) => setRegBankNameText(e.target.value)} disabled={!canEnterRegBankDetails} />
                                        </FormControl>
                                    </div>
                                    <div className="col-sm-3">
                                        <InputLabel>UPI</InputLabel>
                                        <FormControl size="small" className="W-100">
                                            <Select labelId="SelectRegUPITypeType" value={SelectRegUPITypeType} onChange={(e) => setSelectRegUPITypeType(e.target.value)} disabled={!canEnterRegUpiDetails}>
                                                <MenuItem value=""><em>None</em></MenuItem>
                                                {masters.upiType?.map(x => (<MenuItem key={x.id} value={x.id}>{x.name}</MenuItem>))}
                                            </Select>
                                        </FormControl>
                                    </div>
                                    <div className="col-sm-3">
                                        <InputLabel>UPI Trans. No</InputLabel>
                                        <FormControl className="W-100">
                                            <TextField variant="outlined" size="small" value={regTransactionNo} onChange={(e) => setRegTransactionNo(e.target.value)} disabled={!canEnterRegUpiDetails} />
                                        </FormControl>
                                    </div>
                                    <div className="col-sm-3">
                                        <InputLabel>Card Trans. No.</InputLabel>
                                        <FormControl className="W-100">
                                            <TextField variant="outlined" size="small" value={regCardTransactionNo} onChange={(e) => setRegCardTransactionNo(e.target.value)} disabled={!canEnterRegBankDetails} />
                                        </FormControl>
                                    </div>
                                </div>
                            </div>
                            <Divider style={{ border: "1px solid dimgray", marginTop: "15px" }} />
                        </>
                    )}
                    <div className="col-sm-12" style={{ marginTop: "25px" }}>
                        {showRegFeeInPayment && (
                            <h3 className="hd text-primary" style={{ marginTop: "0px", marginBottom: "8px", width: "100% !important" }}>Consultation Payment</h3>
                        )}
                        <div className="row">
                            <div className="col-sm-2">
                                <InputLabel>Bill Type</InputLabel>
                                <FormControl size="small" className="W-100">
                                    <Select labelId="SelectBillTypeType" value={SelectBillTypeType} onChange={handleBillTypeChange}>
                                        <MenuItem value=""><em>None</em></MenuItem>
                                        {masters.billType?.map(x => (<MenuItem key={x.id} value={x.id}>{x.name}</MenuItem>))}
                                    </Select>
                                </FormControl>
                            </div>
                            <div className="col-sm-2">
                                <InputLabel>Paymode Type</InputLabel>
                                <FormControl size="small" className="W-100">
                                    <Select labelId="SelectPaymodeTypeType" value={payModeDropdownValue} onChange={handlePayModeChange}>
                                        <MenuItem value=""><em>None</em></MenuItem>
                                        {effectivePayModeName && !(masters.payMode || []).some(x => String(x.id) === String(effectivePayModeName)) && (
                                            <MenuItem value={effectivePayModeName}>{effectivePayModeName}</MenuItem>
                                        )}
                                        {(masters.payMode || []).map(x => (<MenuItem key={x.id} value={x.id}>{x.name}</MenuItem>))}
                                    </Select>
                                </FormControl>
                            </div>
                            <div className="col-sm-2">
                                <InputLabel>Cash Amount</InputLabel>
                                <FormControl className="W-100">
                                    <TextField variant="outlined" size="small" value={cashAmount} onChange={(e) => handlePaymentAmountChange('cash', e.target.value)} disabled={!canEnterPaymentAmounts} />
                                </FormControl>
                            </div>
                            <div className="col-sm-2">
                                <InputLabel>Card Amount</InputLabel>
                                <FormControl className="W-100">
                                    <TextField variant="outlined" size="small" value={cardAmount} onChange={(e) => handlePaymentAmountChange('card', e.target.value)} disabled={!canEnterPaymentAmounts} />
                                </FormControl>
                            </div>
                            <div className="col-sm-2">
                                <InputLabel>UPI Amount</InputLabel>
                                <FormControl className="W-100">
                                    <TextField variant="outlined" size="small" value={upiAmount} onChange={(e) => handlePaymentAmountChange('upi', e.target.value)} disabled={!canEnterPaymentAmounts} />
                                </FormControl>
                            </div>
                            <div className="col-sm-2">
                                <InputLabel>Due Amount</InputLabel>
                                <FormControl className="W-100">
                                    <TextField variant="outlined" size="small" value={opDueAmount} disabled />
                                </FormControl>
                            </div>
                        </div>
                    </div>
                    <div className="col-sm-12" style={{ marginTop: "25px" }}>
                        <div className="row">
                            <div className="col-sm-3">
                                <InputLabel>Bank Name</InputLabel>
                                <FormControl className="W-100">
                                    <TextField variant="outlined" size="small" value={bankNameText} onChange={(e) => setBankNameText(e.target.value)} disabled={!canEnterBankDetails} />
                                </FormControl>
                            </div>
                            <div className="col-sm-3">
                                <InputLabel>UPI</InputLabel>
                                <FormControl size="small" className="W-100">
                                    <Select labelId="SelectUPITypeType" value={SelectUPITypeType} onChange={(e) => setSelectUPITypeType(e.target.value)} disabled={!canEnterUpiDetails}>
                                        <MenuItem value=""><em>None</em></MenuItem>
                                        {masters.upiType?.map(x => (<MenuItem key={x.id} value={x.id}>{x.name}</MenuItem>))}
                                    </Select>
                                </FormControl>
                            </div>
                            <div className="col-sm-3">
                                <InputLabel>UPI Trans. No</InputLabel>
                                <FormControl className="W-100">
                                    <TextField variant="outlined" size="small" value={transactionNo} onChange={(e) => setTransactionNo(e.target.value)} disabled={!canEnterUpiDetails} />
                                </FormControl>
                            </div>
                            <div className="col-sm-3">
                                <InputLabel>Card Trans. No.</InputLabel>
                                <FormControl className="W-100">
                                    <TextField variant="outlined" size="small" value={cardTransactionNo} onChange={(e) => setCardTransactionNo(e.target.value)} disabled={!canEnterBankDetails} />
                                </FormControl>
                            </div>
                        </div>
                    </div>
                    <Divider style={{ border: "1px solid dimgray", marginTop: "10px" }} />
                    <div className="col-sm-12 d-flex justify-content-end" style={{ marginTop: "10px" }}>
                        <Button disabled={isLockedAfterOPReview || (isSaved && !isReviewLoaded) || !reviewCanSave} style={{ marginRight: "10px" }} onClick={handleSave} size="small" variant="contained" color="primary" startIcon={<BiSolidSave />}>
                            {getSaveButtonText()}
                        </Button>
                        <Button onClick={handleClose3} size="small" variant="contained" color="error" startIcon={<FaRegWindowClose />}>Cancel</Button>
                    </div>
                </Typography>
            </Box>
        </Modal>
    );

    return (
        <>
            <CommonToast toastState={toastState} onClose={handleToastClose} centered />
            <Backdrop open={isMastersLoading || isSaving || isReviewLoading} sx={{ color: '#fff', zIndex: 9999 }}>
                <div style={{ textAlign: 'center' }}>
                    <CircularProgress color="inherit" />
                    <div style={{ marginTop: 12, fontSize: 14 }}>
                        {isReviewLoading ? reviewLoadingText : mastersLoadingText}
                    </div>
                </div>
            </Backdrop>
            <Modal
                open={openReceipt}
                onClose={handleCloseReceipt}
                aria-labelledby="receipt-view-title"
                aria-describedby="receipt-view-pdf">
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
                        <h3 id="receipt-view-title" className="hd text-primary" style={{ margin: 0 }}>Receipt View</h3>
                        <Button onClick={handleCloseReceipt} size="small" variant="contained" color="error" startIcon={<FaRegWindowClose />}>Close</Button>
                    </div>
                    <Divider style={{ border: "1px solid dimgray", marginBottom: "10px" }} />
                    {receiptPdfUrl && (
                        <iframe
                            id="receipt-view-pdf"
                            title="Receipt View"
                            src={receiptPdfUrl}
                            style={{ width: "100%", height: "calc(100% - 58px)", border: "1px solid #c7c7c7" }}
                        />
                    )}
                </Box>
            </Modal>
            <Modal
                open={openCardView}
                onClose={handleCloseCardView}
                aria-labelledby="card-view-title"
                aria-describedby="card-view-pdf">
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
                        <h3 id="card-view-title" className="hd text-primary" style={{ margin: 0 }}>Card View</h3>
                        <Button onClick={handleCloseCardView} size="small" variant="contained" color="error" startIcon={<FaRegWindowClose />}>Close</Button>
                    </div>
                    <Divider style={{ border: "1px solid dimgray", marginBottom: "10px" }} />
                    {cardPdfUrl && (
                        <iframe
                            id="card-view-pdf"
                            title="Card View"
                            src={cardPdfUrl}
                            style={{ width: "100%", height: "calc(100% - 58px)", border: "1px solid #c7c7c7" }}
                        />
                    )}
                </Box>
            </Modal>
            <div className="right-content">

                <div className="breadcrumb flat" style={{ marginTop: "10px", marginBottom: "0px" }}>
                    <Link href="#">Home</Link>
                    <Link href="#">OutPatient</Link>
                    <Link href="#" className="active">Reg & OutPatient</Link>
                </div>

                <div className="col-sm-12">
                    <div className="card shadow border-0" ref={elementRef} style={{ background: '#fff', padding: '10px', margin: "0px 0px" }}>
                        <div className="row">
                            <div className="col-sm-3">
                                <h3 className="hd  text-primary" style={{ marginTop: "10px", marginBottom: "10px", width: "100% !important" }}>Registration</h3>
                            </div>
                            <div className="col-sm-2">

                            </div>
                            <div className="col-sm-2">

                            </div>
                            <div className="col-sm-3">

                            </div>
                            <div className="col-sm-2 d-flex justify-content-end">
                                <Button size="small" variant="contained" color="primary" onClick={handleNewRecord} style={{ marginRight: "8px" }}>New</Button>
                                <button disabled={isReviewUiLocked} color="warning" style={{ fontSize: '15px', padding: '0px', border: 'none', background: 'transparent', marginBottom: '5px' }} onClick={toggleFullscreen}><BsArrowsFullscreen /></button>
                            </div>
                        </div>
                        <Divider style={{ border: "1px solid dimgray" }} />
                        {enableRegistration && (
                            <div className="reg-container">
                                <div className="col-sm-12" style={{ marginTop: "10px" }} >
                                    <div className="row">
                                        <div className="col-sm-3">
                                            <InputLabel className="Mandatory-text">UHID / UMR No</InputLabel>
                                            <div className="W-100">
                                                {isNew ? (
                                                    <TextField
                                                        size="small"
                                                        fullWidth
                                                        value={umrNo || ''}
                                                        disabled
                                                    />
                                                ) : (
                                                    <Autocomplete
                                                        disablePortal
                                                        options={UMRList}
                                                        size="small"
                                                        value={SelectUMR}
                                                        disabled={isSaved}
                                                        onChange={(e, val) => {
                                                            setSelectUMR(val);
                                                            setUmrNo(val?.UMRNo || '');
                                                            populateRegisteredPatient(val?.UMRNo);
                                                        }}
                                                        renderInput={(params) => (
                                                            <TextField {...params} placeholder="Select UMR" />
                                                        )}
                                                    />
                                                )}
                                            </div>
                                        </div>
                                        <div className="col-sm-2">
                                            <FormGroup row style={{ paddingTop: "15px" }} >
                                                <FormControlLabel control={<Checkbox checked={isNew} onChange={() => handleModeChange("NEW")} disabled={isSaved} />} label="New" />
                                                <FormControlLabel control={<Checkbox checked={isOld} onChange={() => handleModeChange("OLD")} disabled={isSaved} />} label="Old" />
                                            </FormGroup>
                                        </div>
                                        <div className="col-sm-2">

                                        </div>
                                        <div className="col-sm-5 d-flex justify-content-end">
                                            <FormGroup row style={{ paddingTop: "15px" }} >
                                                <FormControlLabel control={<Checkbox checked={isRegistration} onChange={handleRegistrationChange} disabled={isSaved || !isNew} />} label="Registration" />
                                                <FormControlLabel control={<Checkbox checked={isConsultation} onChange={handleConsultationChange} disabled={isSaved || !isNew} />} label="Reg & OutPatient" />
                                            </FormGroup>
                                        </div>
                                    </div>
                                </div>
                                <fieldset disabled={!enableRegistration || isSaved} style={{ border: 0, padding: 0, margin: 0 }}>
                                    <div className="col-sm-12" style={{ marginTop: "10px" }} >
                                        <div className="row">
                                            <div className="col-sm-5">
                                                <div className="row">
                                                    <div className="col-sm-3">
                                                        <InputLabel className="Mandatory-text">Prefix</InputLabel>
                                                        <FormControl size="small" className="W-100">
                                                            <Select value={SelectPrefixType} onChange={handlePrefixChange} disabled={!enableRegistration || isSaved}>
                                                                <MenuItem value=""><em>None</em></MenuItem>
                                                                {masters.prefix?.map(x => (<MenuItem key={x.id} value={x.id}>{x.name}</MenuItem>))}
                                                            </Select>
                                                        </FormControl>
                                                    </div>
                                                    <div className="col-sm-9">
                                                        <InputLabel className="Mandatory-text">Patient Name</InputLabel>
                                                        <FormControl className="W-100">
                                                            <TextField variant="outlined" size="small" value={patientName} onChange={(e) => setPatientName(e.target.value)} required disabled={isSaved} />
                                                        </FormControl>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="col-sm-3">
                                                <div className="row">
                                                    <div className="col-sm-6">
                                                        <InputLabel>Aadhar No. </InputLabel>
                                                        <FormControl className="W-100">
                                                            <TextField variant="outlined" size="small" value={aadharNo} inputProps={{ maxLength: 12 }} onChange={(e) => setAadharNo(e.target.value.replace(/\D/g, ''))} disabled={isSaved} />
                                                        </FormControl>
                                                    </div>
                                                    <div className="col-sm-6">
                                                        <InputLabel>Religion </InputLabel>
                                                        <FormControl size="small" className="W-100">
                                                            <Select labelId="SelectReligionType" value={SelectReligionType} onChange={(e) => setSelectReligionType(e.target.value)} disabled={isSaved}>
                                                                <MenuItem value=""><em>None</em></MenuItem>
                                                                {masters.religion?.map(x => (<MenuItem key={x.id} value={x.id}>{x.name}</MenuItem>))}
                                                            </Select>
                                                        </FormControl>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="col-sm-4">
                                                <div className="row">
                                                    <div className="col-sm-12">
                                                        <InputLabel>Email </InputLabel>
                                                        <FormControl className="W-100">
                                                            <TextField variant="outlined" size="small" value={email} onChange={(e) => setEmail(e.target.value)} disabled={isSaved} />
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
                                                    <div className="col-sm-2">
                                                        <InputLabel className="Mandatory-text">Age</InputLabel>
                                                        <FormControl className="W-100">
                                                            <TextField
                                                                variant="outlined"
                                                                size="small"
                                                                value={ageYears}
                                                                onChange={(e) => {
                                                                    const v = e.target.value.replace(/[^0-9]/g, '');
                                                                    setAgeYears(v);
                                                                    setAgeMonths('0');
                                                                    setAgeDays('0');
                                                                    syncDobFromAge(v, 0, 0);
                                                                }}
                                                                disabled={isSaved}
                                                            />
                                                        </FormControl>
                                                    </div>
                                                    <div className="col-sm-2">
                                                        <InputLabel>Years </InputLabel>
                                                        <FormControl className="W-100">
                                                            <TextField variant="outlined" size="small" value={ageYears} disabled />
                                                        </FormControl>
                                                    </div>
                                                    <div className="col-sm-2">
                                                        <InputLabel>Months </InputLabel>
                                                        <FormControl className="W-100">
                                                            <TextField
                                                                variant="outlined"
                                                                size="small"
                                                                value={ageMonths}
                                                                disabled
                                                            />
                                                        </FormControl>
                                                    </div>
                                                    <div className="col-sm-2">
                                                        <InputLabel>Days </InputLabel>
                                                        <FormControl className="W-100">
                                                            <TextField
                                                                variant="outlined"
                                                                size="small"
                                                                value={ageDays}
                                                                disabled
                                                            />
                                                        </FormControl>
                                                    </div>
                                                    <div className="col-sm-4">
                                                        <InputLabel className="Mandatory-text">Gender</InputLabel>
                                                        <FormControl size="small" className="W-100">
                                                            <Select labelId="SelectGenderType" value={SelectGenderType} disabled={isGenderDisabled || isSaved} onChange={(e) => setSelectGenderType(e.target.value)}>
                                                                <MenuItem value=""><em>None</em></MenuItem>
                                                                {genderOptions?.map(x => (<MenuItem key={x.id} value={x.id}>{x.name}</MenuItem>))}
                                                            </Select>
                                                        </FormControl>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="col-sm-3">
                                                <div className="row">
                                                    <div className="col-sm-6">
                                                        <InputLabel>Occupation </InputLabel>
                                                        <FormControl size="small" className="W-100">
                                                            <Select labelId="SelectOccupationType" value={SelectOccupationType} onChange={(e) => setSelectOccupationType(e.target.value)} disabled={isSaved}>
                                                                <MenuItem value=""><em>None</em></MenuItem>
                                                                {masters.occupation?.map(x => (<MenuItem key={x.id} value={x.id}>{x.name}</MenuItem>))}
                                                            </Select>
                                                        </FormControl>
                                                    </div>
                                                    <div className="col-sm-6">
                                                        <InputLabel>Education </InputLabel>
                                                        <FormControl size="small" className="W-100">
                                                            <Select labelId="SelectEducationType" value={SelectEducationType} onChange={(e) => setSelectEducationType(e.target.value)} disabled={isSaved}>
                                                                <MenuItem value=""><em>None</em></MenuItem>
                                                                {masters.education?.map(x => (<MenuItem key={x.id} value={x.id}>{x.name}</MenuItem>))}
                                                            </Select>
                                                        </FormControl>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="col-sm-4">
                                                <div className="row">
                                                    <div className="col-sm-6">
                                                        <InputLabel>Blood Group </InputLabel>
                                                        <FormControl size="small" className="W-100">
                                                            <Select labelId="SelectBloodGroupType" value={SelectBloodGroupType} onChange={(e) => setSelectBloodGroupType(e.target.value)} disabled={isSaved}>
                                                                <MenuItem value=""><em>None</em></MenuItem>
                                                                {masters.bloodGroup?.map(x => (<MenuItem key={x.id} value={x.id}>{x.name}</MenuItem>))}
                                                            </Select>
                                                        </FormControl>
                                                    </div>
                                                    <div className="col-sm-6">
                                                        <InputLabel>Martial </InputLabel>
                                                        <FormControl size="small" className="W-100">
                                                            <Select labelId="SelectMartialType" value={SelectMartialType} onChange={(e) => setSelectMartialType(e.target.value)} disabled={isSaved}>
                                                                <MenuItem value=""><em>None</em></MenuItem>
                                                                {masters.maritalStatus?.map(x => (<MenuItem key={x.id} value={x.id}>{x.name}</MenuItem>))}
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
                                                    <div className="col-sm-4">
                                                        <InputLabel className="Mandatory-text">Date Of Birth</InputLabel>
                                                        <LocalizationProvider dateAdapter={AdapterDayjs}>
                                                            <DemoContainer components={['DatePicker']}>
                                                                <DatePicker size="small" format="DD-MM-YYYY" value={dob}  onChange={(newVal) => { setDob(newVal); syncAgeFromDob(newVal); }}  disabled={isSaved} />
                                                            </DemoContainer>
                                                        </LocalizationProvider>
                                                    </div>
                                                    <div className="col-sm-4">
                                                        <InputLabel className="Mandatory-text">Phone No</InputLabel>
                                                        <FormControl className="W-100">
                                                            <TextField variant="outlined" size="small" value={phoneNo} inputProps={{ maxLength: 10 }} onChange={(e) => setPhoneNo(e.target.value.replace(/\D/g, ''))} disabled={isSaved} />
                                                        </FormControl>
                                                    </div>
                                                    <div className="col-sm-4">
                                                        <InputLabel>Emergency No.</InputLabel>
                                                        <FormControl className="W-100">
                                                            <TextField variant="outlined" size="small" value={emergencyNo} inputProps={{ maxLength: 10 }} onChange={(e) => setEmergencyNo(e.target.value.replace(/\D/g, ''))} disabled={isSaved} />
                                                        </FormControl>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="col-sm-3">
                                                <div className="row">
                                                    <div className="col-sm-4">
                                                        <InputLabel>Staff</InputLabel>
                                                        <FormControl size="small" className="W-100">
                                                            <Select labelId="SelectStaffType" value={SelectStaffType} onChange={(e) => setSelectStaffType(e.target.value)} disabled={isSaved}>
                                                                <MenuItem value=""><em>None</em></MenuItem>
                                                                <MenuItem value={1} >Yes</MenuItem>
                                                                <MenuItem value={2} >No</MenuItem>
                                                            </Select>
                                                        </FormControl>
                                                    </div>
                                                    <div className="col-sm-8">
                                                        <InputLabel>Company</InputLabel>
                                                        <FormControl size="small" className="W-100">
                                                            <Select labelId="SelectWorkCompanyType" value={SelectWorkCompanyType} onChange={handleWorkCompanyChange} disabled={isSaved}>
                                                                <MenuItem value=""><em>None</em></MenuItem>
                                                                {(masters.company || []).map(x => (<MenuItem key={x.code} value={x.code}>{x.name}</MenuItem>))}
                                                            </Select>
                                                        </FormControl>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="col-sm-4">
                                                <div className="row">
                                                    <div className="col-sm-6">
                                                        <InputLabel>Ref By</InputLabel>
                                                        <FormControl className="W-100">
                                                            <TextField variant="outlined" size="small" value={refBy} onChange={(e) => setRefBy(e.target.value)} disabled={isSaved} />
                                                        </FormControl>
                                                    </div>
                                                    <div className="col-sm-6">
                                                        <InputLabel>Old UHID / UMR No</InputLabel>
                                                        <FormControl className="W-100">
                                                            <TextField variant="outlined" size="small" value={oldUHID} onChange={(e) => setOldUHID(e.target.value)} disabled />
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
                                                            <TextField variant="outlined" size="small" value={regFee} onChange={(e) => setRegFee(e.target.value)} disabled={isSaved} />
                                                        </FormControl>
                                                    </div>
                                                    <div className="col-sm-9">
                                                        <InputLabel className="Mandatory-text">Area / Address</InputLabel>
                                                        <FormControl className="W-100">
                                                            <TextField variant="outlined" size="small" value={address} onChange={(e) => setAddress(e.target.value)} disabled={isSaved} />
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
                                                            options={(masters.village || []).map(x => ({ label: x.name, Id: x.id }))}
                                                            value={SelectVillage}
                                                            onChange={handleVillageChange}
                                                            disabled={isSaved}
                                                            size='small'
                                                            renderInput={(params) => <TextField {...params} />}
                                                        />
                                                    </div>
                                                    <div className="col-sm-6">
                                                        <InputLabel>Mandal</InputLabel>
                                                        <Autocomplete
                                                            disablePortal
                                                            options={(masters.mandal || []).map(x => ({ label: x.name, Id: x.id }))}
                                                            value={SelectMandal}
                                                            onChange={(e, val) => setSelectMandal(val)}
                                                            disabled={isSaved}
                                                            size='small'
                                                            renderInput={(params) => <TextField {...params} />}
                                                        />
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="col-sm-4">
                                                <div className="row">
                                                    <div className="col-sm-6">
                                                        <InputLabel>District</InputLabel>
                                                        <Autocomplete
                                                            disablePortal
                                                            options={(masters.district || []).map(x => ({ label: x.name, Id: x.id }))}
                                                            value={SelectDistrict}
                                                            onChange={(e, val) => setSelectDistrict(val)}
                                                            disabled={isSaved}
                                                            size='small'
                                                            renderInput={(params) => <TextField {...params} />}
                                                        />
                                                    </div>
                                                    <div className="col-sm-6">
                                                        <InputLabel>State</InputLabel>
                                                        <FormControl className="W-100">
                                                            <TextField variant="outlined" size="small" value={villageState} disabled={isSaved} />
                                                        </FormControl>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="col-sm-12 d-flex justify-content-end" style={{ marginTop: "10px" }}>
                                        {isRegistration && !isConsultation && (
                                            <Button
                                                disabled={isReviewUiLocked || (isSaved && !isReviewLoaded) || !enableRegistration || !reviewCanSave}
                                                onClick={handleSaveClick}
                                                size="small"
                                                variant="contained"
                                                color="primary"
                                                startIcon={<BiSolidSave />}
                                            >
                                                {getSaveButtonText()}
                                            </Button>
                                        )}
                                        {isRegistration && !isConsultation && renderPaySaveModal()}
                                    </div>
                                </fieldset>
                            </div>
                        )}

                        {enableConsultation && (
                            <div className="consultation-container">
                                <fieldset disabled={!enableConsultation} style={{ border: 0, padding: 0, margin: 0 }}>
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
                                                        <InputLabel className="Mandatory-text">Consultant</InputLabel>
                                                        <FormControl size="small" className="W-100">
                                                            <Select labelId="SelectConsultantType" value={SelectConsultantType} onChange={handleConsultantChange} disabled={!enableConsultation || isSaved}>
                                                                <MenuItem value=""><em>None</em></MenuItem>
                                                                {(masters.consultant || []).map(x => (<MenuItem key={x.code} value={x.code}>{x.name}</MenuItem>))}
                                                            </Select>
                                                        </FormControl>
                                                    </div>
                                                    <div className="col-sm-6">
                                                        <InputLabel className="Mandatory-text">Department</InputLabel>
                                                        <FormControl size="small" className="W-100">
                                                            <Select labelId="SelectDepartmentType" value={SelectDepartmentType} onChange={(e) => setSelectDepartmentType(e.target.value)} disabled={!enableConsultation || isSaved}>
                                                                <MenuItem value=""><em>None</em></MenuItem>
                                                                {SelectDepartmentType ? (<MenuItem value={SelectDepartmentType}>{departmentName || SelectDepartmentType}</MenuItem>) : null}
                                                            </Select>
                                                        </FormControl>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="col-sm-3">
                                                <div className="row">
                                                    <div className="col-sm-5">
                                                        <InputLabel className="Mandatory-text">OP Type</InputLabel>
                                                        <FormControl size="small" className="W-100">
                                                            <Select labelId="SelectOPTypeType" value={SelectOPTypeType} onChange={(e) => setSelectOPTypeType(e.target.value)} disabled>
                                                                <MenuItem value=""><em>None</em></MenuItem>
                                                                {(masters.opType || []).map(x => (<MenuItem key={x.id} value={x.id}>{x.name}</MenuItem>))}
                                                            </Select>
                                                        </FormControl>
                                                    </div>
                                                    <div className="col-sm-3">
                                                        <InputLabel>T.No.</InputLabel>
                                                        <FormControl className="W-100">
                                                            <TextField variant="outlined" size="small" value={tokenNo} disabled />
                                                        </FormControl>
                                                    </div>
                                                    <div className="col-sm-4">
                                                        <InputLabel>Shift</InputLabel>
                                                        <FormControl size="small" className="W-100">
                                                            <Select labelId="Shift" value={shift} onChange={(e) => setShift(e.target.value)} disabled>
                                                                <MenuItem value=""><em>None</em></MenuItem>
                                                                <MenuItem value="Morning">Morning</MenuItem>
                                                                <MenuItem value="After Noon">After Noon</MenuItem>
                                                                <MenuItem value="Evening">Evening</MenuItem>
                                                            </Select>
                                                        </FormControl>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="col-sm-4">
                                                <div className="row">
                                                    <div className="col-sm-4">
                                                        <InputLabel>Bill Type</InputLabel>
                                                        <FormControl size="small" className="W-100">
                                                            <Select labelId="SelectBillTypeType" value={SelectBillTypeType} onChange={handleBillTypeChange} disabled={!enableConsultation || isSaved}>
                                                                <MenuItem value=""><em>None</em></MenuItem>
                                                                {masters.billType?.map(x => (<MenuItem key={x.id} value={x.id}>{x.name}</MenuItem>))}
                                                            </Select>
                                                        </FormControl>
                                                    </div>
                                                    <div className="col-sm-4">
                                                        <InputLabel>Pat. Cat.</InputLabel>
                                                        <FormControl size="small" className="W-100">
                                                            <TextField variant="outlined" size="small" value={patientCategoryText} disabled />
                                                        </FormControl>
                                                    </div>
                                                    <div className="col-sm-4">
                                                        <InputLabel>IP No.</InputLabel>
                                                        <FormControl className="W-100">
                                                            <TextField
                                                                inputRef={ipNoInputRef}
                                                                variant="outlined"
                                                                size="small"
                                                                value={ipNo}
                                                                onChange={(e) => setIpNo(e.target.value)}
                                                                onKeyDown={(e) => {
                                                                    if (e.key === 'Enter' && reviewMode === 'IP') loadIPReview();
                                                                }}
                                                                disabled={reviewMode !== 'IP' || isReviewLoaded}
                                                            />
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
                                                    <div className="col-sm-4">
                                                        <InputLabel className="Mandatory-text">Company</InputLabel>
                                                        <FormControl size="small" className="W-100">
                                                            <Select labelId="SelectCompanyType" value={SelectCompanyType} onChange={handleCompanyChange} disabled={!enableConsultation || isSaved}>
                                                                <MenuItem value=""><em>None</em></MenuItem>
                                                                {(masters.company || []).map(x => (<MenuItem key={x.code} value={x.code}>{x.name}</MenuItem>))}
                                                            </Select>
                                                        </FormControl>
                                                    </div>
                                                    <div className="col-sm-4">
                                                        <InputLabel className="Mandatory-text">Patient Source</InputLabel>
                                                        <FormControl size="small" className="W-100">
                                                            <TextField
                                                                variant="outlined"
                                                                size="small"
                                                                value={companySerRate}
                                                                onChange={(e) => setCompanySerRate(e.target.value)}
                                                                disabled
                                                            />
                                                        </FormControl>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="col-sm-3">
                                                <div className="row">
                                                    <div className="col-sm-7">
                                                        <InputLabel>Referral</InputLabel>
                                                        <FormControl size="small" className="W-100">
                                                            <Select labelId="SelectReferralByType" value={SelectReferralByType} onChange={handleReferralChange} disabled={!enableConsultation || isSaved}>
                                                                <MenuItem value=""><em>None</em></MenuItem>
                                                                {(masters.referral || []).map(x => (<MenuItem key={x.id} value={x.id}>{x.name}</MenuItem>))}
                                                            </Select>
                                                        </FormControl>
                                                    </div>
                                                    <div className="col-sm-5">
                                                        <InputLabel>Ref Type</InputLabel>
                                                        <FormControl size="small" className="W-100">
                                                            <TextField variant="outlined" size="small" value={SelectReferralTypeType || ''} disabled />
                                                        </FormControl>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="col-sm-4">
                                                <div className="row">
                                                    <div className="col-sm-4">
                                                        <InputLabel>OP Number</InputLabel>
                                                        <FormControl className="W-100">
                                                            <TextField
                                                                inputRef={opNoInputRef}
                                                                value={opNo}
                                                                onChange={(e) => setOpNo(e.target.value)}
                                                                onKeyDown={(e) => {
                                                                    if (e.key === 'Enter' && reviewMode === 'OP') loadOPReview();
                                                                }}
                                                                variant="outlined"
                                                                size="small"
                                                                disabled={reviewMode !== 'OP' || isReviewLoaded}
                                                            />
                                                        </FormControl>
                                                    </div>
                                                    <div className="col-sm-4">
                                                        <InputLabel>OP Date</InputLabel>
                                                        <FormControl className="W-100">
                                                            <TextField value={opDate.format("DD-MM-YYYY")} placeholder="DD-MM-YYYY" variant="outlined" size="small" disabled />
                                                        </FormControl>
                                                    </div>
                                                    <div className="col-sm-4">
                                                        <InputLabel>Valid Upto</InputLabel>
                                                        <FormControl className="W-100">
                                                            <TextField value={validUpto} placeholder="DD-MM-YYYY" variant="outlined" size="small" disabled />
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
                                                            <TextField variant="outlined" size="small" value={diagnosis} onChange={(e) => setDiagnosis(e.target.value)} disabled={!enableConsultation || isSaved} />
                                                        </FormControl>
                                                    </div>
                                                    <div className="col-sm-6">
                                                        <InputLabel>PRO Name</InputLabel>
                                                        <FormControl className="W-100">
                                                            <TextField variant="outlined" size="small" value={proName} onChange={(e) => setProName(e.target.value)} disabled={!enableConsultation || isSaved} />
                                                        </FormControl>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="col-sm-3">
                                                <div className="row">
                                                    <div className="col-sm-8">
                                                        <InputLabel>Guardian</InputLabel>
                                                        <FormControl className="W-100">
                                                            <TextField variant="outlined" size="small" value={guardian} onChange={(e) => setGuardian(e.target.value)} disabled={!enableConsultation} />
                                                        </FormControl>
                                                    </div>
                                                    <div className="col-sm-4">
                                                        <Button disabled={isReviewUiLocked || !enableConsultation || !!reviewMode} onClick={handleOpen1} size="small" variant="contained" color="primary" style={{ width: "100%", marginTop: "15px" }}>Details</Button>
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
                                                                                <InputLabel>Relation</InputLabel>
                                                                                <FormControl size="small" className="W-100">
                                                                                    <Select labelId="SelectRelationType" value={SelectRelationType} onChange={(e) => setSelectRelationType(e.target.value)} disabled={isSaved}>
                                                                                        <MenuItem value=""><em>None</em></MenuItem>
                                                                                        {masters.guardian?.map(x => (<MenuItem key={x.id} value={x.id}>{x.name}</MenuItem>))}
                                                                                    </Select>
                                                                                </FormControl>
                                                                            </div>
                                                                            <div className="col-sm-2">
                                                                                <InputLabel>Age</InputLabel>
                                                                                <FormControl className="W-100">
                                                                                    <TextField variant="outlined" size="small" value={guardianAge} onChange={(e) => setGuardianAge(e.target.value)} disabled={isSaved} />
                                                                                </FormControl>
                                                                            </div>
                                                                            <div className="col-sm-3">
                                                                                <InputLabel>Age Unit</InputLabel>
                                                                                <FormControl className="W-100">
                                                                                    <TextField variant="outlined" size="small" value={guardianAgeUnit} onChange={(e) => setGuardianAgeUnit(e.target.value)} disabled={isSaved} />
                                                                                </FormControl>
                                                                            </div>
                                                                            <div className="col-sm-3">
                                                                                <InputLabel>Gender</InputLabel>
                                                                                <FormControl className="W-100">
                                                                                    <TextField variant="outlined" size="small" value={guardianGender} onChange={(e) => setGuardianGender(e.target.value)} disabled={isSaved} />
                                                                                </FormControl>
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                    <div className="col-sm-12" style={{ marginTop: "15px" }}>
                                                                        <div className="row">
                                                                            <div className="col-sm-6">
                                                                                <InputLabel>Phone no</InputLabel>
                                                                                <FormControl className="W-100">
                                                                                    <TextField variant="outlined" size="small" value={guardianPhoneNo} inputProps={{ maxLength: 10 }} onChange={(e) => setGuardianPhoneNo(e.target.value.replace(/\D/g, ''))} disabled={isSaved} />
                                                                                </FormControl>
                                                                            </div>
                                                                            <div className="col-sm-6">
                                                                                <InputLabel>Aadhar Number</InputLabel>
                                                                                <FormControl className="W-100">
                                                                                    <TextField value={guardianAadharNo} inputProps={{ maxLength: 12 }} onChange={(e) => setGuardianAadharNo(e.target.value.replace(/\D/g, ''))} variant="outlined" size="small" disabled={isSaved} />
                                                                                </FormControl>
                                                                            </div>

                                                                        </div>
                                                                    </div>
                                                                    <div className="col-sm-12" style={{ marginTop: "15px" }}>
                                                                        <div className="row">
                                                                            <div className="col-sm-6">
                                                                                <InputLabel>Education</InputLabel>
                                                                                <FormControl className="W-100">
                                                                                    <TextField variant="outlined" size="small" value={guardianEducation} onChange={(e) => setGuardianEducation(e.target.value)} disabled={isSaved} />
                                                                                </FormControl>
                                                                            </div>
                                                                            <div className="col-sm-6">
                                                                                <InputLabel>Occupation</InputLabel>
                                                                                <FormControl className="W-100">
                                                                                    <TextField variant="outlined" size="small" value={guardianOccupation} onChange={(e) => setGuardianOccupation(e.target.value)} disabled={isSaved} />
                                                                                </FormControl>
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                    <div className="col-sm-12" style={{ marginTop: "15px" }}>
                                                                        <div className="row">
                                                                            <div className="col-sm-12">
                                                                                <InputLabel>Address / Area</InputLabel>
                                                                                <FormControl className="W-100">
                                                                                    <TextField variant="outlined" size="small" value={guardianAddress} onChange={(e) => setGuardianAddress(e.target.value)} disabled={isSaved} />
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
                                                        <InputLabel>Authorized By</InputLabel>
                                                        <FormControl size="small" className="W-100">
                                                            <Select labelId="SelectAuthorizedByType" value={SelectAuthorizedByType} onChange={(e) => setSelectAuthorizedByType(e.target.value)} disabled={!enableConsultation || isSaved}>
                                                                <MenuItem value=""><em>None</em></MenuItem>
                                                                <MenuItem value={1} selected>MD</MenuItem>
                                                                <MenuItem value={2} selected>CEO</MenuItem>
                                                            </Select>
                                                        </FormControl>
                                                    </div>
                                                    <div className="col-sm-3">
                                                        <InputLabel>Disc In %</InputLabel>
                                                        <FormControl className="W-100">
                                                            <TextField value={discountPercent} onChange={(e) => handleDiscountPercent(e.target.value)} disabled={!isDiscountEnabled} variant="outlined" size="small" />
                                                        </FormControl>
                                                    </div>
                                                    <div className="col-sm-3">
                                                        <InputLabel>Disc In Rs</InputLabel>
                                                        <FormControl className="W-100">
                                                            <TextField value={discountAmount} onChange={(e) => handleDiscountAmount(e.target.value)} disabled={!isDiscountEnabled} variant="outlined" size="small" />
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
                                                            <TextField variant="outlined" size="small" value={remarks} onChange={(e) => setRemarks(e.target.value)} disabled={!enableConsultation || isSaved} />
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
                                                            <TextField value={grossAmount} variant="outlined" size="small" disabled />
                                                        </FormControl>
                                                    </div>
                                                    <div className="col-sm-4">
                                                        <InputLabel>Disc Amount</InputLabel>
                                                        <FormControl className="W-100">
                                                            <TextField value={discountAmount} onChange={(e) => handleDiscountAmount(e.target.value)} disabled={!isDiscountEnabled} variant="outlined" size="small" />
                                                        </FormControl>
                                                    </div>
                                                    <div className="col-sm-4">
                                                        <InputLabel>Net Amount</InputLabel>
                                                        <FormControl className="W-100">
                                                            <TextField value={netAmount} variant="outlined" size="small" disabled />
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
                                                        <Button disabled={isReviewUiLocked} onClick={handleOPReviewClick} size="small" variant="contained" color="primary" style={{ width: "100%" }}>OP Review</Button>
                                                    </div>
                                                    <div className="col-sm-4">
                                                        <Button disabled={isReviewUiLocked || isOPReviewLoaded} onClick={handleIPReviewClick} size="small" variant="contained" color="primary" style={{ width: "100%" }}>IP Review</Button>
                                                    </div>
                                                    <div className="col-sm-4">
                                                        <Button disabled={isReviewUiLocked || !enableConsultation || !!reviewMode} onClick={handleOpen2} size="small" variant="contained" color="primary" style={{ width: "100%" }}>Vitals</Button>
                                                        <Modal
                                                            open={open2}
                                                            onClose={handleClose2}
                                                            aria-labelledby="modal-modal-title1"
                                                            aria-describedby="modal-modal-description1"          >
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
                                                                                    <TextField variant="outlined" size="small" value={pulseRate} onChange={(e) => setPulseRate(e.target.value)} disabled={isSaved} />
                                                                                </FormControl>
                                                                            </div>
                                                                            <div className="col-sm-3">
                                                                                <InputLabel>BP</InputLabel>
                                                                                <FormControl className="W-100">
                                                                                    <TextField variant="outlined" size="small" value={bp} onChange={(e) => setBp(e.target.value)} disabled={isSaved} />
                                                                                </FormControl>
                                                                            </div>
                                                                            <div className="col-sm-3">
                                                                                <InputLabel>Resp. Rate</InputLabel>
                                                                                <FormControl className="W-100">
                                                                                    <TextField variant="outlined" size="small" value={respRate} onChange={(e) => setRespRate(e.target.value)} disabled={isSaved} />
                                                                                </FormControl>
                                                                            </div>
                                                                            <div className="col-sm-3">
                                                                                <InputLabel>SPO2</InputLabel>
                                                                                <FormControl className="W-100">
                                                                                    <TextField variant="outlined" size="small" value={spo2} onChange={(e) => setSpo2(e.target.value)} disabled={isSaved} />
                                                                                </FormControl>
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                    <div className="col-sm-12" style={{ marginTop: "15px" }}>
                                                                        <div className="row">
                                                                            <div className="col-sm-3">
                                                                                <InputLabel>Temp</InputLabel>
                                                                                <FormControl className="W-100">
                                                                                    <TextField variant="outlined" size="small" value={temperature} onChange={(e) => setTemperature(e.target.value)} disabled={isSaved} />
                                                                                </FormControl>
                                                                            </div>
                                                                            <div className="col-sm-3">
                                                                                <InputLabel>Weight</InputLabel>
                                                                                <FormControl className="W-100">
                                                                                    <TextField variant="outlined" size="small" value={weight} onChange={(e) => setWeight(e.target.value)} disabled={isSaved} />
                                                                                </FormControl>
                                                                            </div>
                                                                            <div className="col-sm-3">
                                                                                <InputLabel>Height</InputLabel>
                                                                                <FormControl className="W-100">
                                                                                    <TextField variant="outlined" size="small" value={height} onChange={(e) => setHeight(e.target.value)} disabled={isSaved} />
                                                                                </FormControl>
                                                                            </div>
                                                                            <div className="col-sm-3">
                                                                                <InputLabel>BMI</InputLabel>
                                                                                <FormControl className="W-100">
                                                                                    <TextField variant="outlined" size="small" value={bmi} onChange={(e) => setBmi(e.target.value)} disabled={isSaved} />
                                                                                </FormControl>
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                    <div className="col-sm-12" style={{ marginTop: "15px" }}>
                                                                        <div className="row">
                                                                            <div className="col-sm-3">
                                                                                <InputLabel>GRBS</InputLabel>
                                                                                <FormControl className="W-100">
                                                                                    <TextField variant="outlined" size="small" value={grbs} onChange={(e) => setGrbs(e.target.value)} disabled={isSaved} />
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
                                                        <Button disabled={isReviewUiLocked || isOPReviewLoaded || !isSaved || (!!reviewMode && !isReviewLoaded)} onClick={handleReceiptView} size="small" variant="contained" color="primary" style={{ width: "100%" }}>Rept. View</Button>
                                                    </div>
                                                    <div className="col-sm-4">
                                                        <Button disabled={isReviewUiLocked || isOPReviewLoaded || !isSaved || (!!reviewMode && !isReviewLoaded)} onClick={handleCardView} size="small" variant="contained" color="primary" style={{ width: "100%" }}>Card View</Button>
                                                    </div>
                                                    <div className="col-sm-4">
                                                        <Button disabled={isLockedAfterOPReview || (isSaved && !isReviewLoaded) || !(enableRegistration || enableConsultation) || !reviewCanSave} onClick={handleSaveClick} size="small" variant="contained" color="primary" style={{ width: "100%" }} > {getSaveButtonText()} </Button>
                                                        {renderPaySaveModal()}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </fieldset>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </>
    )
}

export default OPCreate;
