import { Link } from "react-router-dom";
import { useState, useRef, useCallback, useEffect } from "react";
import axios from "axios";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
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
import CommonToast, { useCommonToast } from '../../Components/CommonToast';
import * as React from "react";
import dayjs from "dayjs";



const AdvBillingCreate = () => {

    const LHstyle = {
        position: 'absolute',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        width: 550,
        height: 'auto !important',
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

    // Update a single row checkbox
    const handleToggleRow = (id, value) => {
        const updated = rows.map((r) =>
            r.id === id ? { ...r, checked: value } : r
        );
        setRows(updated);
    };


    const [open3, setOpen3] = useState(false);
    const [open4, setOpen4] = useState(false);

    const handleClose3 = () => setOpen3(false);
    const handleClose4 = () => setOpen4(false);

    const [openReceipt, setOpenReceipt] = useState(false);
    const [receiptPdfUrl, setReceiptPdfUrl] = useState('');
    const handleCloseReceipt = () => setOpenReceipt(false);
    const handleCloselbh = () => setOpen4(false);


    const { toastState, showToast, handleToastClose } = useCommonToast();

    const normalizePaymentName = (value) => String(value || '').toLowerCase().replace(/[^a-z]/g, '');

    const findMasterByPaymentName = (list, name) => {
        const expected = normalizePaymentName(name);
        if (!expected) return null;
        return (list || []).find((x) => normalizePaymentName(x.name) === expected)
            || (list || []).find((x) => normalizePaymentName(x.name).includes(expected))
            || (list || []).find((x) => normalizePaymentName(x.code) === expected)
            || null;
    };

    const [SelectPatNo, setSelectPatNo] = useState(null);
    const [allPatientOptions, setAllPatientOptions] = useState([]);
    const [patientLoading, setPatientLoading] = useState(false);
    //    const searchTimerRef = useRef(null);
    const mapPatientOption = (x) => ({
        ...x,
        umrNo: x.umrNo || x.UMRNo,
        label: [x.ipNo, x.umrNo || x.UMRNo, x.phone, x.name].filter(Boolean).join(' , '),
    });

    const filterPatientOptions = (options, { inputValue }) => {
        const term = (inputValue || '').trim().toLowerCase();
        if (!term) return options;
        return options.filter((opt) => {
            const haystack = [opt.ipNo, opt.umrNo, opt.phone, opt.name, opt.prefix]
                .filter(Boolean)
                .join(' ')
                .toLowerCase();
            return haystack.includes(term);
        });
    };

    // debounce ref for fallback search
    const searchFallbackTimer = useRef(null);

    const loadPatientOptions = async () => {
        setPatientLoading(true);
        try {
            const res = await axios.get('/api/AdvanceandFinalBill/IPPatientsList');
            if (!res.data?.length) {
                setAllPatientOptions([]);
                showToast('No results found', 'warning');
                return;
            }
            setAllPatientOptions((res.data || []).map(mapPatientOption));
        } catch (err) {
            console.error('Error loading OP patients:', err);
            showToast(err.message, 'error');
            setAllPatientOptions([]);
        } finally {
            setPatientLoading(false);
        }
    };

    // Called on every keystroke in the Autocomplete input.
    // If 3+ chars typed and nothing matches the preloaded list, hits the search endpoint.
    const handlePatientInputChange = useCallback((inputValue) => {
        if (searchFallbackTimer.current) clearTimeout(searchFallbackTimer.current);

        const term = (inputValue || '').trim().toLowerCase();
        if (term.length < 3) return; // wait for at least 3 chars

        // check if preloaded list already has a match
        const hasMatch = allPatientOptions.some(opt => {
            const haystack = [opt.ipNo, opt.umrNo, opt.phone, opt.name]
                .filter(Boolean).join(' ').toLowerCase();
            return haystack.includes(term);
        });

        if (hasMatch) return; // preloaded data is sufficient

        // no match — debounce a server search
        searchFallbackTimer.current = setTimeout(async () => {
            setPatientLoading(true);
            try {
                const res = await axios.get(
                    `/api/AdvanceandFinalBill/IPPatientsListbySearch?search=${encodeURIComponent(inputValue.trim())}`
                );
                const newOpts = (res.data || []).map(mapPatientOption);
                if (newOpts.length === 0) {
                    showToast('No matching patients found', 'warning');
                    return;
                }
                // merge into allPatientOptions, avoiding duplicates by ipNo
                setAllPatientOptions(prev => {
                    const existingIds = new Set(prev.map(o => o.ipNo));
                    const fresh = newOpts.filter(o => !existingIds.has(o.ipNo));
                    return [...prev, ...fresh];
                });
            } catch (err) {
                console.error('Error searching patients:', err);
                showToast(err.message, 'error');
            } finally {
                setPatientLoading(false);
            }
        }, 350);
    }, [allPatientOptions]);

    // — patient form fields —
    const [umrNo, setUmrNo] = useState('');
    const [patPrefix, setPatPrefix] = useState('');
    const [hospName, sethospName] = useState('');
    const [hospAdd, sethospAdd] = useState('');
    const [LabCount, setLabCount] = useState('');

    const [patName, setPatName] = useState('');
    const [patGender, setPatGender] = useState('');
    const [patAge, setPatAge] = useState('');
    const [patAgeY, setPatAgeY] = useState('');
    const [patAgeM, setPatAgeM] = useState('');
    const [patAgeD, setPatAgeD] = useState('');
    const [opNo, setOpNo] = useState('');
    const [ipNo, setIpNo] = useState('');
    const [billNo, setbillNo] = useState('');
    const [newbtnstatus, setnewbtnstatus] = useState(false);
    const [fullviewbtnstatus, setfullviewbtnstatus] = useState(true);
    const [viewbtnstatus, setviewbtnstatus] = useState(true);
    const [islabHistorydisabled, setislabHistorydisabled] = useState(true);
    const [paybtnstatus, setpaybtnstatus] = useState(false);
    const [consultant, setConsultant] = useState('');
    const [department, setDepartment] = useState('');
    const [company, setCompany] = useState('');
    const [patCategory, setPatCategory] = useState('');
    const [category, setCategory] = useState('');
    const [payMode, setPayMode] = useState('');
    const [billDate, setbillDate] = useState('');
    const [serrate, setSerrate] = useState('');
    const [ward, setWard] = useState('');
    const [wardtype, setWardtype] = useState('');
    const [doa, setDoa] = useState('');
    const [patCRF, setPatCRF] = useState('');
    const now = new Date();
    const day = String(now.getDate()).padStart(2, "0");
    const month = String(now.getMonth() + 1).padStart(2, "0"); // Months start at 0
    const year = now.getFullYear();
    const hours = String(now.getHours()).padStart(2, "0");
    const minutes = String(now.getMinutes()).padStart(2, "0");

    const clearPatientFields = () => {
        setUmrNo('');
        setPatPrefix('');
        setPatName('');
        setPatGender('');
        setPatAge('');
        setPatAgeY('');
        setPatAgeM('');
        setPatAgeD('');
        setOpNo('');
        setConsultant('');
        setDepartment('');
        setCompany('');
        setPatCategory('');
        setCategory('');
        setPayMode('');
        setbillDate(day + '-' + month + '-' + year + ' ' + hours + ':' + minutes);
        setSerrate('');
        sethospName('');
        sethospAdd('');
        setIpNo('');
        setWard('');
        setWardtype('');
        setDoa('');
        setPatCRF('');
    };

    const populatePatientFields = (val) => {
        if (!val) { clearPatientFields(); return; }

        setLabCount(val.labCount || '');

        if (val.labCount != null && val.labCount > 0)
            setislabHistorydisabled(false);
        else
            setislabHistorydisabled(true);

        setUmrNo(val.umrNo || '');
        setPatPrefix(val.prefix || '');
        setPatName(val.name || '');
        setPatGender(val.gender || '');
        setPatAge(val.age != null ? String(val.age) : '');
        setPatAgeY(val.ageY != null ? String(val.ageY) : '');
        setPatAgeM(val.ageM != null ? String(val.ageM) : '');
        setPatAgeD(val.ageD != null ? String(val.ageD) : '');
        setOpNo(val.opNo || '');
        setIpNo(val.ipNo || '');
        setConsultant(val.condoc || '');
        setDepartment(val.dept || '');
        setCompany(val.company || '');
        setPatCategory(val.patcat || '');
        setCategory(val.category || '');
        setPatCRF(val.patcrf || '');

        setPayMode(val.paymode || '');
        //setbillDate(day + '-' + month + '-' + year + ' ' + hours + ':' + minutes);
        setSerrate(val.serrate || '');
        setSelectCompanyType(val.compRef || '');
        sethospName(val.zname || '');
        sethospAdd(val.zadd1 + ' ' + val.zadd2 || '');
        setWard(val.ward || '');
        setWardtype(val.wardtype || '');
        setDoa(val.doa || '');
        setReceiptTypeStatus(false);
    };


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



    /*InPatient DropDowns*/
    const [SelectReceiptType, setSelectReceiptType] = useState('All');
    const [SelectCompanyType, setSelectCompanyType] = useState('');
    const [SelectBillTypeType, setSelectBillTypeType] = useState('');
    const [SelectAuthorizedBy, setSelectAuthorizedBy] = useState('');
    const [SelectPaymodeTypeType, setSelectPaymodeTypeType] = useState('');
    const [SelectUPITypeType, setSelectUPITypeType] = useState('');

    // — dropdown lists from API —
    const [receiptTypeList, setReceiptTypeList] = useState([]);
    const [authorizedByList, setAuthorizedByList] = useState([]);
    const [billTypeList, setBillTypeList] = useState([]);
    const [paymodeTypeList, setPaymodeTypeList] = useState([]);
    const [upiTypeList, setUpiTypeList] = useState([]);
    const [ReceiptTypeStatus, setReceiptTypeStatus] = useState(true);

    // — payment modal fields —
    const [cashAmount, setCashAmount] = useState('');
    const [cardAmount, setCardAmount] = useState('');
    const [upiAmount, setUpiAmount] = useState('');
    const [dueAmount, setDueAmount] = useState('');
    const [creditAmount, setCreditAmount] = useState('');
    const [grossTotal, setgrossTotal] = useState('');

    const [bankNameText, setBankNameText] = useState('');
    const [transactionNo, setTransactionNo] = useState('');
    const [isSaving, setIsSaving] = useState(false);
    const [compdueAmount, setcompDueAmount] = useState('');

    // — test master search —
    const [testOptions, setTestOptions] = useState([]);
    const [testLoading, setTestLoading] = useState(false);
    const [SelectTest, setSelectTest] = useState(null);
    const testSearchTimerRef = useRef(null);

    // — current investigation line fields —
    const [invQty, setInvQty] = useState(1);
    const [invFee, setInvFee] = useState('');
    const [invAmount, setInvAmount] = useState('');
    const [invServiceCategory, setInvServiceCategory] = useState('');
    const [invServiceType, setInvServiceType] = useState('');
    const [invServiceCode, setInvServiceCode] = useState('');
    const [rowreptType, setrowreptType] = useState('');






    useEffect(() => {
        const loadDropdowns = async () => {
            try {
                const type = "ADVBilling";
                const res = await axios.get('/api/AdvanceandFinalBill/GenerateLabBillingNumber/' + type);
                if (res.data && res.data.lbopNo != "") {
                    setbillNo(res.data.lbopNo);
                    setbillDate(day + '-' + month + '-' + year + ' ' + hours + ':' + minutes);
                } else {
                    showToast("Failed to generate Lab Billing Number", "error");
                }
                const patType = "IP";
                const [authorizedRes, billTypeRes, paymodeRes, upiRes] = await Promise.all([
                    axios.get('/api/AdvanceandFinalBill/AuthorizedBy'),
                    axios.get('/api/AdvanceandFinalBill/BillTypes'),
                    axios.get('/api/AdvanceandFinalBill/Paymodes'),
                    axios.get('/api/AdvanceandFinalBill/UPITypes'),
                ]);
                setAuthorizedByList(authorizedRes.data || []);
                setBillTypeList(billTypeRes.data || []);
                setPaymodeTypeList(paymodeRes.data || []);
                setUpiTypeList(upiRes.data || []);
                await loadPatientOptions();



            } catch (err) {
                console.error('Error loading dropdown lists:', err);
                showToast(err.message, "error");
            }
        };
        loadDropdowns();
    }, []);



    const [rows, setRows] = useState([]);
    const nextSerialNo = rows.length + 1;


    // ─── FULL BILL PDF — one page per service type ────────────────────────────
    const handleFullBillView = () => {
        if (billNo != "") {
            const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
            const currentDate = dayjs();
            const pageW = doc.internal.pageSize.getWidth();
            const margin = 10;
            const colMid = pageW / 2;
            const blue = [0, 102, 204];
            const black = [0, 0, 0];
            const teal = [204, 229, 229];   // header row bg  (#CCE5E5)
            let y = 10;

            // ── helpers ──────────────────────────────────────────────────────────
            const line = (x1, y1, x2, y2, color = black, lw = 0.3) => {
                doc.setDrawColor(...color);
                doc.setLineWidth(lw);
                doc.line(x1, y1, x2, y2);
            };
            const rect = (x, yr, w, h, fillColor) => {
                if (fillColor) { doc.setFillColor(...fillColor); doc.rect(x, yr, w, h, 'F'); }
                doc.setDrawColor(...black);
                doc.setLineWidth(0.3);
                doc.rect(x, yr, w, h, 'S');
            };
            const text = (str, x, yr, opts = {}) => {
                doc.setFont('helvetica', opts.bold ? 'bold' : 'normal');
                doc.setFontSize(opts.size || 9);
                doc.setTextColor(...(opts.color || black));
                doc.text(String(str || ''), x, yr, { align: opts.align || 'left' });
            };
            const labelVal = (label, value, lx, vx, yr, opts = {}) => {
                text(label, lx, yr, { bold: true, size: opts.size || 9 });
                text(':', lx + (opts.colonOffset || 18), yr, { size: opts.size || 9 });
                text(value, vx, yr, { size: opts.size || 9 });
            };

            // ── outer border ─────────────────────────────────────────────────────
            rect(margin, y, pageW - margin * 2, 148);

            // ── Patient Info block (left) ─────────────────────────────────────────
            let infoTop = y + 3;
            let leftX = margin + 3;
            let rightX = colMid + 3;
            let rowH = 3;
            text(`${hospName}`, (pageW) / 2, infoTop + rowH * 1 + 1, { bold: true, size: 20, align: 'center' });
            text(`${hospAdd}`, (pageW) / 2, infoTop + rowH * 3, { bold: true, size: 12, align: 'center' });

            // horizontal separator after info block
            let sepY = y + rowH * 4 + 2;
            line(margin, sepY, pageW - margin, sepY);

            infoTop = y + 18;
            leftX = margin + 3;
            rightX = colMid + 3;
            rowH = 6;
            labelVal('Pat. Name', `${patPrefix} ${patName}`.trim(), leftX, leftX + 20, infoTop + rowH * 0, { colonOffset: 16 });
            labelVal('Pat. N0', `${ipNo}`.trim(), leftX, leftX + 20, infoTop + rowH * 1, { colonOffset: 16 });
            labelVal('Age/Sex', `${patAgeY || patAge || ''} Years  /  ${patGender}`, leftX, leftX + 20, infoTop + rowH * 2, { colonOffset: 16 });
            labelVal('Phone No', SelectPatNo?.phone || '', leftX, leftX + 20, infoTop + rowH * 3, { colonOffset: 16 });

            labelVal('Rept No.', `${billNo}`, rightX, rightX + 22, infoTop + rowH * 0, { colonOffset: 18 });
            // Pat No + Pat Type on same line
            labelVal('Rept. Date', `${billDate}`, rightX, rightX + 22, infoTop + rowH * 1, { colonOffset: 18 });
            text('Ward Name', rightX + 46, infoTop + rowH * 1, { bold: true });
            text(':', rightX + 64, infoTop + rowH * 1);
            text('O', rightX + 66, infoTop + rowH * 1);

            labelVal('Consultant', consultant || '', rightX, rightX + 22, infoTop + rowH * 3, { colonOffset: 18 });

            // vertical divider between left & right info
            line(colMid, infoTop - 3, colMid, infoTop + rowH * 4);

            // horizontal separator after info block
            sepY = infoTop + rowH * 4;
            line(margin, sepY, pageW - margin, sepY);

            // ── Centre title ─────────────────────────────────────────────────────
            // const receiptLabel = receiptTypeList.find(r => r.code === SelectReceiptType)?.name || SelectReceiptType || 'Fee';
            text(`Lab Investigation Fee Receipt : PAID`, pageW / 2, sepY + 5, {
                bold: true, size: 10, color: blue, align: 'center',
            });

            const titleSepY = sepY + 8;
            line(margin, titleSepY, pageW - margin, titleSepY);

            // ── Dr. Name / Department ─────────────────────────────────────────────
            labelVal('Sponsor (Company)', company || '', leftX, leftX + 20, titleSepY + 5);
            labelVal('Department', department || '', pageW / 2 - 5, pageW / 2 + 18, titleSepY + 5, { colonOffset: 22 });
            line(margin, titleSepY + 8, pageW - margin, titleSepY + 8);

            // ── Table ─────────────────────────────────────────────────────────────
            const tableStartY = titleSepY + 9;
            const checkedRows = rows.filter(r => r.checked);

            // drawPageHeader redraws the patient-info block on every continuation page
            const drawPageHeader = (data) => {
                if (data.pageNumber === 1) return; // already drawn above
                const pY = 10;
                let pInfoTop = pY + 3;
                let pLeftX   = margin + 3;
                let pRightX  = colMid + 3;
                let pRowH    = 3;

                rect(margin, pY, pageW - margin * 2, 148);
                text(`${hospName}`, pageW / 2, pInfoTop + pRowH * 1 + 1, { bold: true, size: 20, align: 'center' });
                text(`${hospAdd}`,  pageW / 2, pInfoTop + pRowH * 3,     { bold: true, size: 12, align: 'center' });
                let pSepY = pY + pRowH * 4 + 2;
                line(margin, pSepY, pageW - margin, pSepY);

                pInfoTop = pY + 18; pRowH = 6;
                labelVal('Pat. Name',   `${patPrefix} ${patName}`.trim(), pLeftX, pLeftX + 20, pInfoTop + pRowH * 0, { colonOffset: 16 });
                labelVal('Pat. N0',     `${ipNo}`.trim(),                 pLeftX, pLeftX + 20, pInfoTop + pRowH * 1, { colonOffset: 16 });
                labelVal('Age/Sex',     `${patAgeY || patAge || ''} Years  /  ${patGender}`, pLeftX, pLeftX + 20, pInfoTop + pRowH * 2, { colonOffset: 16 });
                labelVal('Phone No',    SelectPatNo?.phone || '',          pLeftX, pLeftX + 20, pInfoTop + pRowH * 3, { colonOffset: 16 });
                labelVal('Rept No.',    `${billNo}`,                       pRightX, pRightX + 22, pInfoTop + pRowH * 0, { colonOffset: 18 });
                labelVal('Rept. Date',  `${billDate}`,                     pRightX, pRightX + 22, pInfoTop + pRowH * 1, { colonOffset: 18 });
                labelVal('Consultant',  consultant || '',                  pRightX, pRightX + 22, pInfoTop + pRowH * 3, { colonOffset: 18 });
                line(colMid, pInfoTop - 3, colMid, pInfoTop + pRowH * 4);
                pSepY = pInfoTop + pRowH * 4;
                line(margin, pSepY, pageW - margin, pSepY);
                text(`Lab Investigation Fee Receipt : PAID`, pageW / 2, pSepY + 5, { bold: true, size: 10, color: blue, align: 'center' });
                const pTitleSepY = pSepY + 8;
                line(margin, pTitleSepY, pageW - margin, pTitleSepY);
                labelVal('Sponsor (Company)', company || '', pLeftX, pLeftX + 20, pTitleSepY + 5);
                labelVal('Department', department || '', pageW / 2 - 5, pageW / 2 + 18, pTitleSepY + 5, { colonOffset: 22 });
                line(margin, pTitleSepY + 8, pageW - margin, pTitleSepY + 8);
            };

            autoTable(doc, {
                startY: tableStartY,
                margin: { left: margin, right: margin },
                // on continuation pages start below the redrawn header
                startY: tableStartY,
                pageBreak: 'auto',
                rowPageBreak: 'avoid',
                head: [['S.No.', 'Bill No.', 'Bill Date', 'Voucher Type', 'Amount']],
                body: [[
                    1,
                    billNo || '',
                    billDate,
                    'Advance',
                    Number(grossTotal || 0),
                ]],
                headStyles: {
                    fillColor: teal, textColor: black, fontStyle: 'bold', fontSize: 9,
                    halign: 'center',
                },
                bodyStyles: { fontSize: 9, textColor: black },
                columnStyles: {
                    0: { cellWidth: 15, halign: 'center' },
                    1: { cellWidth: 50, halign: 'center' },
                    2: { cellWidth: 40, halign: 'center' },
                    3: { cellWidth: 40, halign: 'center' },
                    4: { cellWidth: 40, halign: 'right' },
                },
                tableLineColor: black,
                tableLineWidth: 0.3,
                theme: 'grid',
                didDrawPage: drawPageHeader,
                // on new pages push table start below the redrawn header (148px header ≈ 72mm)
                didParseCell: undefined,
            });

            let afterTableY = doc.lastAutoTable.finalY;
            const pageHeight = doc.internal.pageSize.getHeight();

            // ensure footer content fits; add a page if needed
            if (afterTableY + 40 > pageHeight - margin) {
                doc.addPage();
                drawPageHeader({ pageNumber: 2 }); // redraw header on new page
                afterTableY = titleSepY + 9;        // position after redrawn header
            }
            // ── Gross Amount row ──────────────────────────────────────────────────
            text('Gross Amt', pageW - margin - 28 - 3, afterTableY + 5, { bold: true, align: 'right' });
            text(Number(grossTotal || 0).toFixed(2), pageW - margin - 2, afterTableY + 5, { align: 'right' });
            //line(margin, afterTableY + 7, pageW - margin, afterTableY + 7);

            // ── Amount in words ───────────────────────────────────────────────────
            const amtWords = numberToWords(grossTotal || 0);
            if (afterTableY + 12 > pageHeight - margin) {
                doc.addPage();
                afterTableY = titleSepY + 9;
            }
            text(`Total Amount in words :  ${amtWords} Only`, leftX, afterTableY + 13, { size: 9 });


            // ── Payment breakdown ─────────────────────────────────────────────────
            let pmY = afterTableY + 20;
            const payments = [
                { label: 'Cash', val: cashAmount },
                { label: 'Card', val: cardAmount },
                { label: 'UPI', val: upiAmount },
                { label: effectivePayModeName || payMode, val: null }, // fallback for other modes
            ];

            // show only modes where user entered an amount, or the effective paymode
            const payLines = [];
            if (Number(cashAmount || 0) > 0) payLines.push({ label: 'Cash', val: cashAmount });
            if (Number(cardAmount || 0) > 0) payLines.push({ label: 'Card', val: cardAmount });
            if (Number(upiAmount || 0) > 0) {
                const upiLabel = (upiTypeList || []).find(x => String(x.id) === String(SelectUPITypeType))?.name || 'UPI';
                payLines.push({ label: upiLabel, val: upiAmount });
            }
            if (Number(dueAmount || 0) > 0) payLines.push({ label: 'Due', val: dueAmount });
            if (Number(creditAmount || 0) > 0) payLines.push({ label: 'Credit', val: creditAmount });
            if (payLines.length === 0 && effectivePayModeName)
                payLines.push({ label: effectivePayModeName, val: grossAmount });

            payLines.forEach(p => {
                if (pmY > pageHeight - margin) {
                    doc.addPage();
                    pmY = titleSepY + 9;
                }
                text(`${p.label} :  ${Number(p.val || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`, leftX, pmY, { bold: true, size: 9 });
                pmY += 6;
            });

            if (pmY + 18 > pageHeight - margin) {
                doc.addPage();
                pmY = titleSepY + 9;
            }
            text('Prepared By', leftX, pmY + 6, { align: 'left' });
            doc.text(`: ${localStorage.getItem('userName') || localStorage.getItem('userId') || 'Admin'}`, leftX + 56, pmY + 6);

            text('Printed By', leftX, pmY + 12, { align: 'left' });
            doc.text(`: ${localStorage.getItem('userName') || localStorage.getItem('userId') || 'Admin'}`, leftX + 56, pmY + 12);

            text('Printed On', leftX, pmY + 18, { align: 'left' });
            doc.text(`: ${currentDate.format('DD/MM/YYYY HH:mm:ss')}`, leftX + 56, pmY + 18);

            text('Authorised Signature', pageW - margin - 28 - 3, pmY + 18, { align: 'right' });

            // doc.save(`Bill_${billNo || opNo || 'receipt'}.pdf`);
            if (receiptPdfUrl) {
                URL.revokeObjectURL(receiptPdfUrl);
            }

            const blobUrl = URL.createObjectURL(doc.output('blob'));
            setReceiptPdfUrl(blobUrl);
            setOpenReceipt(true);
        }
        else {
            showToast("Bill No Not Generated", "error");
        }

    };
    // ─────────────────────────────────────────────────────────────────────────
    const numberToWords = (num) => {
        if (!num || num === 0) return 'Zero';
        const a = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
            'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen',
            'Seventeen', 'Eighteen', 'Nineteen'];
        const b = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
        const inWords = (n) => {
            if (n < 20) return a[n];
            if (n < 100) return b[Math.floor(n / 10)] + (n % 10 ? ' ' + a[n % 10] : '');
            if (n < 1000) return a[Math.floor(n / 100)] + ' Hundred' + (n % 100 ? ' ' + inWords(n % 100) : '');
            if (n < 100000) return inWords(Math.floor(n / 1000)) + ' Thousand' + (n % 1000 ? ' ' + inWords(n % 1000) : '');
            if (n < 10000000) return inWords(Math.floor(n / 100000)) + ' Lakh' + (n % 100000 ? ' ' + inWords(n % 100000) : '');
            return inWords(Math.floor(n / 10000000)) + ' Crore' + (n % 10000000 ? ' ' + inWords(n % 10000000) : '');
        };
        const rupees = Math.floor(num);
        const paise = Math.round((num - rupees) * 100);
        let result = inWords(rupees) + ' Rupees';
        if (paise > 0) result += ' and ' + inWords(paise) + ' Paise';
        return result;
    };
    // ─────────────────────────────────────────────────────────────────────────


    const getGridTotalAmount = () => rows.filter(r => r.checked).reduce((sum, row) => sum + (Number(row.amount) || 0), 0);

    const buildSplitPayModeName = (cash, card, upi, due) => [
        Number(cash || 0) > 0 ? 'Cash' : '',
        Number(card || 0) > 0 ? 'Card' : '',
        Number(upi || 0) > 0 ? 'UPI' : '',
        Number(due || 0) > 0 ? 'Due' : '',
    ].filter(Boolean).join('');

    const applyPaymentDefaultsFromPayMode = (modeName) => {
        const billType = findMasterByPaymentName(billTypeList, modeName != 'Cash' && modeName != 'Credit' ? 'Cash' : modeName);
        const paymodeType = findMasterByPaymentName(paymodeTypeList, modeName);
        setSelectBillTypeType(billType?.id ?? '');
        setSelectPaymodeTypeType(paymodeType?.id ?? '');
    };

    const syncPaymodeFromAmounts = (cash, card, upi, due, credit, billTypeId = SelectBillTypeType) => {
        const billTypeName = (billTypeList || []).find((x) => String(x.id) === String(billTypeId))?.name || '';
        const isBillTypeCredit = normalizePaymentName(billTypeName).includes('credit');
        const splitName = buildSplitPayModeName(cash, card, upi, due);
        const effectiveName = isBillTypeCredit
            ? 'Credit'
            : (splitName || (Number(credit || 0) > 0 ? 'Credit' : ''));
        // const effectiveName = splitName;
        if (!effectiveName) return;

        setPayMode(effectiveName);
        const matched = findMasterByPaymentName(paymodeTypeList, effectiveName);
        setSelectPaymodeTypeType(matched?.id ?? effectiveName);
    };

    const resetPaymentFields = () => {
        setCashAmount('');
        setCardAmount('');
        setUpiAmount('');
        setDueAmount('');
        setCreditAmount('');
        setBankNameText('');
        setTransactionNo('');
        setSelectUPITypeType('');
        setcompDueAmount('');
        

    };

    const resetpatientFields = () => {
        setUmrNo('');
        setPatPrefix('');
        setPatName('');
        setPatGender('');
        setPatAge('');
        setPatAgeY('');
        setPatAgeM('');
        setPatAgeD('');
        setOpNo('');
        setIpNo('');
        setConsultant('');
        setDepartment('');
        setCompany('');
        setPatCategory('');
        setCategory('');
        setPayMode('');
        setbillDate(day + '-' + month + '-' + year + ' ' + hours + ':' + minutes);
        setSerrate('');
        setSelectCompanyType('');
        //setPatientOptions([]);
        sethospName('');
        sethospAdd('');
        setWard('');
        setWardtype('');
        setDoa('');
        setPatCRF('');

    };
    const handlenewbilling = async () => {
        resetpatientFields();
        setRows([]);
        // setPatientOptions([]);
        setSelectPatNo('');
        setpaybtnstatus(false);
        //setnewbtnstatus(true);
        setislabHistorydisabled(true);
        setfullviewbtnstatus(true);
        setviewbtnstatus(true);
        setReceiptTypeStatus(true);

        const type = "IPBilling";
        const res = await axios.get('/api/AdvanceandFinalBill/GenerateLabBillingNumber/' + type);
        if (res.data && res.data.lbopNo != "") {
            setbillNo(res.data.lbopNo);
            setbillDate(day + '-' + month + '-' + year + ' ' + hours + ':' + minutes);
        } else {
            showToast("Failed to generate Inpatient Lab Billing Number", "error");
        }
    };
    const handleOpen3 = () => {

        if (!umrNo || !ipNo) {
            alert('Please select a patient.');
            return false;
        }

        const gridTotal = getGridTotalAmount();
        const isCreditPaymode = normalizePaymentName(payMode).includes('credit');

        resetPaymentFields();
        applyPaymentDefaultsFromPayMode(payMode);

        if (isCreditPaymode) {
            setCreditAmount(gridTotal > 0 ? String(gridTotal) : '');
        } else {
            setDueAmount(gridTotal > 0 ? String(gridTotal) : '');
            setcompDueAmount(gridTotal > 0 ? String(gridTotal) : '');
        }

        setOpen3(true);
    };


    const handlelhmodal = async () => {
        setOpen4(true);
        try {
            const res = await axios.get(`/api/AdvanceandFinalBill/IPAdvanceHistory?ipNo=${encodeURIComponent(ipNo.trim())}`);
            if (res.data && res.data.length === 0) {
                // Handle no results found
                setLbhistRows([]);
                showToast("No results found", 'warning');
                return;
            }
            else {
                setLbhistRows(res.data);
            }
        } catch (err) {
            console.error("Error searching OP patients:", err);
            showToast(err.message, "error");
            setLbhistRows([]);
        } finally {
            setPatientLoading(false);
        }
    };

    const handleBillTypeChange = (e) => {
        const id = e.target.value;
        setSelectBillTypeType(id);

        const name = normalizePaymentName((billTypeList || []).find(x => String(x.id) === String(id))?.name);
        if (name === 'credit' || name.includes('credit')) {
            selectPayModeByName('credit');
            return;
        }

        if (name === 'cash' || name.includes('cash')) {
            selectPayModeByName('cash');
        }
    };


    const selectPayModeByName = (name) => {
        const expected = normalizePaymentName(name);
        const payMode = (paymodeTypeList || []).find(x => normalizePaymentName(x.name) === expected)
            || (paymodeTypeList || []).find(x => normalizePaymentName(x.name).includes(expected));
        setSelectPaymodeTypeType(payMode?.id || '');
    };

    const handlePayModeChange = (e) => {
        const id = e.target.value;
        if (!id || (paymodeTypeList || []).some((x) => String(x.id) === String(id))) {
            setCashAmount('');
            setCardAmount('');
            setUpiAmount('');
            setDueAmount('');
            setCreditAmount('');
            setBankNameText('');
            setSelectUPITypeType('');
            setTransactionNo('');
        }
        setSelectPaymodeTypeType(id);
        const selectedName = (paymodeTypeList || []).find((x) => String(x.id) === String(id))?.name || id;
        if (selectedName) setPayMode(selectedName);
    };

    const getPaymentSplitTotal = (cash, card, upi, due) =>
        Number(cash || 0) + Number(card || 0) + Number(upi || 0) + Number(due || 0);

    const getPaymentdue = (cash, card, upi) =>
        Number(cash || 0) + Number(card || 0) + Number(upi || 0);

    const handlePaymentAmountChange = (type, value) => {
        const displayValue = value === '' ? '' : value;

        const nextCash = type === 'cash' ? displayValue : cashAmount;
        const nextCard = type === 'card' ? displayValue : cardAmount;
        const nextUpi = type === 'upi' ? displayValue : upiAmount;
        // const nextDue = type === 'due' ? displayValue : dueAmount;
        const nextCredit = type === 'credit' ? displayValue : creditAmount;
        let compgrossTotal = Number(nextCash || 0) + Number(nextCard || 0) + Number(nextUpi || 0);
        let compDueAmount = (Number(netAmount || 0) - nextCash - nextCard - nextUpi);
        //if (compDueAmount < 0) {
        //    alert('Total of Cash, Card, UPI and Due amounts cannot be greater than net amount.');
        //    return;
        //}
        setDueAmount(compDueAmount);
        const nextDue = compDueAmount;
        setgrossTotal(compgrossTotal);

        //if (['cash', 'card', 'upi', 'due'].includes(type)) {
        //    const splitTotal = getPaymentSplitTotal(nextCash, nextCard, nextUpi, nextDue);
        //    if (splitTotal > Number(netAmount || 0)) {
        //        alert('Total of Cash, Card, UPI and Due amounts cannot be greater than net amount.');
        //        return;
        //    }
        //}

        setCashAmount(nextCash);
        setCardAmount(nextCard);
        setUpiAmount(nextUpi);
        //setDueAmount(nextDue);
        setCreditAmount(nextCredit);
        syncPaymodeFromAmounts(nextCash, nextCard, nextUpi, nextDue, nextCredit);
    };

    const validatePaymentBeforeSave = () => {
        if (!umrNo || !ipNo) {
            alert('Please select a patient.');
            return false;
        }

        const splitTotal = getPaymentSplitTotal(cashAmount, cardAmount, upiAmount, dueAmount);
        //if (splitTotal > Number(netAmount || 0)) {
        //    alert('Total of Cash, Card, UPI and Due amounts cannot be greater than net amount.');
        //    return false;
        //}

        const missing = [];
        if (Number(upiAmount || 0) > 0 && !SelectUPITypeType) {
            missing.push('UPI');
        }
        const needsTransactionNo = Number(upiAmount || 0) > 0 || Number(cardAmount || 0) > 0;
        if (needsTransactionNo && !transactionNo.trim()) {
            missing.push('Transaction No');
        }
        if (missing.length) {
            alert(`Mandatory: ${missing.join(', ')}`);
            return false;
        }
        return true;
    };

    const buildSavePayload = () => {
        const upiTypeName = (upiTypeList || []).find((x) => String(x.id) === String(SelectUPITypeType))?.name || '';
        return {
            LB_NO: billNo,
            UMR_NO: umrNo,
            OP_NO: opNo,
            IP_NO: ipNo,
            BILL_TYPE: selectedBillTypeName,
            PAY_MODE: effectivePayModeName,
            PAT_CAT: patCategory,
            SER_RATE: serrate,
            COMP_REF: SelectCompanyType || SelectPatNo?.compRef || '',
            AUTHORIZED_BY: SelectAuthorizedBy ? String(SelectAuthorizedBy) : '',
            GROSS_AMOUNT: grossTotal,
            DISCOUNT_AMOUNT: discountAmount,
            NET_AMOUNT: netAmount,
            RECD_CASH: Number(cashAmount || 0),
            RECD_CARD: Number(cardAmount || 0),
            OP_UPI: Number(upiAmount || 0),
            DUE_AMT: Number(dueAmount || 0),
            CREDIT_AMT: Number(creditAmount || 0),
            BANK_NAME: bankNameText,
            UPI_TYPE: upiTypeName,
            UPI_TRANSACTION_NO: transactionNo,
            COMP_ID: localStorage.getItem('compId'),
            USER_ID: localStorage.getItem('userId'),
            USER_GS: localStorage.getItem('userGs'),
            G_MODE: '1',
            ward: ward,
            DISC_P: discountAmount / 100,
            PAT_CRF: patCRF,
        };
    };

    const handlePaymentSave = async () => {
        if (!validatePaymentBeforeSave()) return;

        setIsSaving(true);
        try {
            const res = await axios.post('/api/AdvanceandFinalBill/AdvBilingSave', buildSavePayload());
            setbillNo(res.data?.lbNo);
            showToast(`Bill saved successfully. Bill No: ${res.data?.lbNo}`, "success");
            handleClose3();
            //  setnewbtnstatus(false);
            setfullviewbtnstatus(false);
            setviewbtnstatus(false);
            setpaybtnstatus(true);
            setislabHistorydisabled(true);

        } catch (err) {
            console.error('Error saving OP billing:', err);

            showToast(err.response?.data?.message || 'Unable to save OP billing.', "error");
        } finally {
            setIsSaving(false);
        }
    };

    const grossAmount = getGridTotalAmount();
    const discountAmount = 0;
    const netAmount = Number((grossAmount - discountAmount).toFixed(2));
    const selectedBillTypeName = (billTypeList || []).find((x) => String(x.id) === String(SelectBillTypeType))?.name || '';
    const isBillTypeCredit = normalizePaymentName(selectedBillTypeName).includes('credit');
    const hasCashAmount = Number(cashAmount || 0) > 0;
    const hasCardAmount = Number(cardAmount || 0) > 0;
    const hasUpiAmount = Number(upiAmount || 0) > 0;
    const hasCreditAmount = Number(creditAmount || 0) > 0;
    const splitPayModeName = buildSplitPayModeName(cashAmount, cardAmount, upiAmount, dueAmount);
    const effectivePayModeName = (splitPayModeName || (paymodeTypeList || []).find((x) => String(x.id) === String(SelectPaymodeTypeType))?.name || payMode);
    const payModeDropdownValue = effectivePayModeName || SelectPaymodeTypeType;
    const canEnterUpiDetails = hasUpiAmount;
    const canEnterBankDetails = hasCardAmount;
    const paymentSplitTotal = getPaymentSplitTotal(cashAmount, cardAmount, upiAmount, dueAmount);
    const paymentdue = getPaymentdue(cashAmount, cardAmount, upiAmount);
    const computedDueAmount = Math.max(0, Number((netAmount - paymentdue).toFixed(2)));

    useEffect(() => {
        if (!open3) return;
        syncPaymodeFromAmounts(cashAmount, cardAmount, upiAmount, dueAmount, creditAmount);
    }, [open3, cashAmount, cardAmount, upiAmount, dueAmount, creditAmount, SelectBillTypeType]);

    // ── Single DataGrid column definition ────────────────────────────────────
    const allChecked = rows.length > 0 && rows.every(r => r.checked);
    const someChecked = rows.some(r => r.checked);
    const [LbhistRows, setLbhistRows] = useState([]);

    var sNoCol = {
        field: 'id', headerName: 'S.No', width: 70,
        renderCell: ({ api, id }) => {
            const idx = api.getRowIndexRelativeToVisibleRows(id);
            return typeof idx === 'number' && idx >= 0 ? idx + 1 : '';
        },
    };

    const labhistColumns = [
        sNoCol,
        { field: 'billno', headerName: 'Bill No.', width: 150, disableColumnMenu: true, sortable: false },
        { field: 'billdate', headerName: 'Bill Date', width: 130, disableColumnMenu: true, sortable: false },
        { field: 'amount', headerName: 'Amount', type: 'number', width: 80, disableColumnMenu: true, sortable: false },
    ];

    const gridColumns = [
        {
            field: 'checked', headerName: '', width: 46,
            sortable: false, disableColumnMenu: true,
            renderHeader: () => (
                <Checkbox
                    size="small"
                    checked={allChecked}
                    indeterminate={someChecked && !allChecked}
                    onClick={e => e.stopPropagation()}
                    onChange={e => setRows(prev => prev.map(r => r._isGroupHeader ? r : { ...r, checked: e.target.checked }))}
                />
            ),
            renderCell: (params) => {
                if (params.row._isGroupHeader) {
                    const row = params.row;
                    return (
                        <div style={{
                            position: 'absolute', left: 0, right: 0, top: 0, bottom: 0,
                            display: 'flex', alignItems: 'center',
                            justifyContent: 'space-between',
                            background: row._bgColor, color: '#fff',
                            padding: '0 10px', fontSize: '13px', fontWeight: 600,
                        }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                {/*<Checkbox*/}
                                {/*    size="small"*/}
                                {/*    checked={!!row._allChk}*/}
                                {/*    indeterminate={!!row._someChk && !row._allChk}*/}
                                {/*    onClick={e => e.stopPropagation()}*/}
                                {/*    onChange={e => {*/}
                                {/*        const v = e.target.checked;*/}
                                {/*        setRows(prev => prev.map(r =>*/}
                                {/*            row._groupIds.has(r.id) ? { ...r, checked: v } : r*/}
                                {/*        ));*/}
                                {/*    }}*/}
                                {/*    sx={{*/}
                                {/*        color: '#fff', padding: '2px',*/}
                                {/*        '&.Mui-checked':               { color: '#fff' },*/}
                                {/*        '&.MuiCheckbox-indeterminate': { color: '#fff' },*/}
                                {/*    }}*/}
                                {/*/>*/}
                                <span>{row._label}</span>
                            </div>
                            {/*  <span style={{ paddingRight: 8 }}>Total: ₹ {Number(row._total || 0).toFixed(2)}</span>*/}
                        </div>
                    );
                }
                return (
                    <Checkbox
                        size="small"
                        checked={!!params.row.checked}
                        onChange={e => handleToggleRow(params.row.id, e.target.checked)}
                    />
                );
            },
            colSpan: (value, row) => row._isGroupHeader ? 12 : 1,
        },
        { field: 'serialNo', headerName: 'SNo.', width: 60, disableColumnMenu: true, sortable: false },
        { field: 'serviceName', headerName: 'Investigation/Service Name', width: 240, disableColumnMenu: true, sortable: false },
        { field: 'qty', headerName: 'Qty', type: 'number', width: 70, disableColumnMenu: true, sortable: false },
        { field: 'fee', headerName: 'Fee', type: 'number', width: 90, disableColumnMenu: true, sortable: false },
        { field: 'amount', headerName: 'Amount', type: 'number', width: 100, disableColumnMenu: true, sortable: false },
        { field: 'serviceCategory', headerName: 'Service Category', width: 170, disableColumnMenu: true, sortable: false },
        { field: 'serviceType', headerName: 'Service Type', width: 150, disableColumnMenu: true, sortable: false },
        { field: 'serviceCode', headerName: 'Ser.Code', width: 90, disableColumnMenu: true, sortable: false },
        { field: 'discPercentage', headerName: 'Disc%', type: 'number', width: 80, disableColumnMenu: true, sortable: false },
        { field: 'discRs', headerName: 'Disc Rs', type: 'number', width: 90, disableColumnMenu: true, sortable: false },
        { field: 'status', headerName: 'Status', width: 90, disableColumnMenu: true, sortable: false },
    ];

    // Build the flat row list with injected group-header sentinel rows
    const buildGridRows = () => {
        if (rows.length === 0) return [];

        // Assign global serial numbers
        let serial = 0;
        const numbered = rows.map(r => ({ ...r, serialNo: ++serial }));

        // Collect group order
        const groups = [];
        const seen = new Set();
        rows.forEach(r => {
            const key = r.reptType || '__OTHER__';
            if (!seen.has(key)) { seen.add(key); groups.push(key); }
        });

        const result = [];
        groups.forEach(groupKey => {
            const groupRows = numbered.filter(r => (r.reptType || '__OTHER__') === groupKey);
            const isPackage = groupKey === 'PKG';

            if (isPackage) {
                // one sub-header per package code
                const subGroups = [...new Set(groupRows.map(r => r.pkgCode || '__NOPKG__'))];
                subGroups.forEach(pkgCode => {
                    const pkgRows = groupRows.filter(r => (r.pkgCode || '__NOPKG__') === pkgCode);
                    const pkgName = pkgRows[0]?.pkgName || pkgCode;
                    const pkgTotal = pkgRows.filter(r => r.checked).reduce((s, r) => s + (Number(r.amount) || 0), 0);
                    const pkgIds = new Set(pkgRows.map(r => r.id));
                    const allChk = pkgRows.every(r => r.checked);
                    const someChk = pkgRows.some(r => r.checked);
                    result.push({
                        _isGroupHeader: true,
                        id: `__hdr__${pkgCode}`,
                        _label: `Package — ${pkgName} (${pkgCode})`,
                        //_total: pkgTotal,
                        _bgColor: '#7b1fa2',
                        _groupIds: pkgIds,
                        //_allChk: allChk,
                        //_someChk: someChk,
                        serialNo: '', serviceName: '', qty: null, fee: null, amount: null,
                        serviceCategory: '', serviceType: '', serviceCode: '',
                        discPercentage: null, discRs: null, status: '', checked: false,
                    });
                    pkgRows.forEach(r => result.push(r));
                });
            } else {
                const label = groupRows[0]?.reptLabel || groupKey;
                const total = groupRows.filter(r => r.checked).reduce((s, r) => s + (Number(r.amount) || 0), 0);
                const ids = new Set(groupRows.map(r => r.id));
                const allChk = groupRows.every(r => r.checked);
                const someChk = groupRows.some(r => r.checked);
                result.push({
                    _isGroupHeader: true,
                    id: `__hdr__${groupKey}`,
                    _label: label,
                    // _total: total,
                    _bgColor: '#1976d2',
                    _groupIds: ids,
                    //_allChk: allChk,
                    //_someChk: someChk,
                    serialNo: '', serviceName: '', qty: null, fee: null, amount: null,
                    serviceCategory: '', serviceType: '', serviceCode: '',
                    discPercentage: null, discRs: null, status: '', checked: false,
                });
                groupRows.forEach(r => result.push(r));
            }
        });
        return result;
    };

    const gridRows = buildGridRows();



    const paginationModel = { page: 1, pageSize: 10 };

    return (
        <>

            <CommonToast toastState={toastState} onClose={handleToastClose} centered />

            <div className="right-content">

                <div className="breadcrumb flat" style={{ marginTop: "10px", marginBottom: "0px" }}>
                    <Link href="#">Home</Link>
                    <Link href="#">Billing</Link>
                    <Link href="#" className="active">OP Billing</Link>
                </div>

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
                                                options={allPatientOptions}
                                                getOptionLabel={(option) => option.label || ''}
                                                filterOptions={filterPatientOptions}
                                                size='small'
                                                value={SelectPatNo}
                                                loading={patientLoading}
                                                noOptionsText="No matching patients"
                                                onInputChange={(e, inputValue, reason) => {
                                                    if (reason === 'input') {
                                                        handlePatientInputChange(inputValue);
                                                    }
                                                }}
                                                onChange={async (e, val) => {
                                                    setSelectPatNo(val);
                                                    if (!val) {
                                                        populatePatientFields(null);
                                                        return;
                                                    }
                                                    try {
                                                        setPatientLoading(true);
                                                        const res = await axios.get(
                                                            `/api/AdvanceandFinalBill/IPPatientsListByIPNO?search=${encodeURIComponent(val.ipNo)}`
                                                        );
                                                        populatePatientFields(res.data?.[0] || val);
                                                    } catch (err) {
                                                        console.error('Error loading patient details:', err);
                                                        populatePatientFields(val);
                                                    } finally {
                                                        setPatientLoading(false);
                                                    }
                                                }}
                                                renderOption={(props, option) => (
                                                    <li {...props} key={option.ipNo}>
                                                        <span style={{ fontSize: '13px' }}>
                                                            <strong>{option.ipNo}</strong>
                                                            {' , '}{option.umrNo}
                                                            {' , '}{option.phone}
                                                            {' , '}{option.name}
                                                        </span>
                                                    </li>
                                                )}
                                                renderInput={(params) => (
                                                    <TextField
                                                        {...params}
                                                        placeholder="Search by IP No / UMR / Phone / Name"
                                                    />
                                                )}
                                            />
                                        </div>
                                        <div className="col-sm-6">
                                            <InputLabel className="Mandatory-text">UHID No. </InputLabel>
                                            <FormControl className="W-100">
                                                <TextField variant="outlined" size="small" value={umrNo} InputProps={{ readOnly: true }} />
                                            </FormControl>
                                        </div>
                                    </div>
                                </div>
                                <div className="col-sm-4">
                                    <div className="row">
                                        <div className="col-sm-3">
                                            <InputLabel className="Mandatory-text">Prefix</InputLabel>
                                            <FormControl className="W-100">
                                                <TextField variant="outlined" size="small" required value={patPrefix} InputProps={{ readOnly: true }} />
                                                <TextField variant="outlined" size="small" required value={hospName} InputProps={{ readOnly: true }} hidden />
                                                <TextField variant="outlined" size="small" required value={hospAdd} InputProps={{ readOnly: true }} hidden />
                                            </FormControl>
                                        </div>
                                        <div className="col-sm-9">
                                            <InputLabel className="Mandatory-text">Patient Name</InputLabel>
                                            <FormControl className="W-100">
                                                <TextField variant="outlined" size="small" required value={patName} InputProps={{ readOnly: true }} />
                                            </FormControl>
                                        </div>
                                    </div>
                                </div>
                                <div className="col-sm-3">
                                    <div className="row">
                                        <div className="col-sm-12">
                                            <InputLabel>Bill Date</InputLabel>
                                            <FormControl className="W-100">
                                                <TextField placeholder="DD-MM-YYYY HH:MM" required value={billDate} InputProps={{ readOnly: true }} variant="outlined" size="small" />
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
                                            <FormControl className="W-100">
                                                <TextField variant="outlined" size="small" value={consultant} InputProps={{ readOnly: true }} />
                                            </FormControl>
                                        </div>
                                        <div className="col-sm-6">
                                            <InputLabel className="Mandatory-text">Department</InputLabel>
                                            <FormControl className="W-100">
                                                <TextField variant="outlined" size="small" value={department} InputProps={{ readOnly: true }} />
                                            </FormControl>
                                        </div>
                                    </div>
                                </div>
                                <div className="col-sm-4">
                                    <div className="row">
                                        <div className="col-sm-3">
                                            <InputLabel className="Mandatory-text">Gender</InputLabel>
                                            <FormControl className="W-100">
                                                <TextField variant="outlined" size="small" value={patGender} InputProps={{ readOnly: true }} />
                                            </FormControl>
                                        </div>
                                        <div className="col-sm-3">
                                            <InputLabel>Age </InputLabel>
                                            <FormControl className="W-100">
                                                <TextField variant="outlined" size="small" value={patAge} InputProps={{ readOnly: true }} />
                                            </FormControl>
                                        </div>
                                        <div className="col-sm-2 text-center">
                                            <InputLabel>Y </InputLabel>
                                            <FormControl className="W-100">
                                                <TextField variant="outlined" size="small" value={patAgeY} InputProps={{ readOnly: true }} />
                                            </FormControl>
                                        </div>
                                        <div className="col-sm-2 text-center">
                                            <InputLabel>M </InputLabel>
                                            <FormControl className="W-100">
                                                <TextField variant="outlined" size="small" value={patAgeM} InputProps={{ readOnly: true }} />
                                            </FormControl>
                                        </div>
                                        <div className="col-sm-2 text-center">
                                            <InputLabel>D </InputLabel>
                                            <FormControl className="W-100">
                                                <TextField variant="outlined" size="small" value={patAgeD} InputProps={{ readOnly: true }} />
                                            </FormControl>
                                        </div>
                                    </div>
                                </div>
                                <div className="col-sm-3">
                                    <div className="row">
                                        <div className="col-sm-6">
                                            <InputLabel>Bill No.</InputLabel>
                                            <FormControl className="W-100">
                                                <TextField variant="outlined" size="small" disabled value={billNo} InputProps={{ readOnly: true }} />
                                            </FormControl>
                                        </div>
                                        <div className="col-sm-6">
                                            <InputLabel>Patient Category</InputLabel>
                                            <FormControl className="W-100">
                                                <TextField variant="outlined" size="small" value={patCategory} InputProps={{ readOnly: true }} />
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
                                        {/*<div className="col-sm-6">*/}
                                        {/*    <InputLabel className="Mandatory-text">Receipt Type</InputLabel>*/}
                                        {/*    <FormControl size="small" className="W-100">*/}
                                        {/*        <Select labelId="SelectReceiptType" value={SelectReceiptType} disabled={ReceiptTypeStatus} onChange={(e) => {*/}
                                        {/*            setSelectReceiptType(e.target.value);*/}
                                        {/*            setSelectTest('All');*/}
                                        {/*            setTestOptions([]);*/}
                                        {/*        }}>*/}
                                        {/*            <MenuItem value="All"><em>All</em></MenuItem>*/}
                                        {/*            {receiptTypeList.map((item) => (*/}
                                        {/*                <MenuItem key={item.code} value={item.code}>{item.name}</MenuItem>*/}
                                        {/*            ))}*/}
                                        {/*        </Select>*/}
                                        {/*    </FormControl>*/}
                                        {/*</div>*/}

                                        <div className="col-sm-6">
                                            <InputLabel>Billtype</InputLabel>
                                            <FormControl className="W-100">
                                                <TextField variant="outlined" size="small" value={payMode} InputProps={{ readOnly: true }} />
                                            </FormControl>
                                        </div>
                                        <div className="col-sm-6">
                                            <InputLabel>Paymode</InputLabel>
                                            <FormControl className="W-100">
                                                <TextField variant="outlined" size="small" value={payMode} InputProps={{ readOnly: true }} />
                                            </FormControl>
                                        </div>
                                    </div>
                                </div>
                                <div className="col-sm-4">
                                    <div className="row">

                                        <div className="col-sm-6">
                                            <InputLabel>Company</InputLabel>
                                            <FormControl className="W-100">
                                                <TextField variant="outlined" size="small" value={company} InputProps={{ readOnly: true }} />
                                            </FormControl>
                                        </div>
                                        <div className="col-sm-6">
                                            <InputLabel>Category</InputLabel>
                                            <FormControl className="W-100">
                                                <TextField labelId="category" variant="outlined" size="small" value={category} InputProps={{ readOnly: true }} />
                                            </FormControl>
                                        </div>

                                    </div>
                                </div>
                                <div className="col-sm-3">
                                    <div className="col-sm-12">
                                        <FormGroup row style={{ paddingTop: "15px" }} >
                                            <FormControlLabel disabled control={<Checkbox />} label="Pharma/Lab" />
                                            <FormControlLabel control={<Checkbox defaultChecked />} label="Hospital" />
                                        </FormGroup>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="col-sm-12" style={{ marginTop: "10px" }} >
                            <div className="row">

                                <div className="col-sm-5">
                                    <div className="row">
                                        <div className="col-sm-6">
                                            <InputLabel>Referal</InputLabel>
                                            <FormControl className="W-100">
                                                <TextField variant="outlined" size="small" />
                                            </FormControl>
                                        </div>
                                        <div className="col-sm-6">
                                            <InputLabel>Authorized By</InputLabel>
                                            <FormControl size="small" className="W-100">
                                                <Select labelId="SelectAuthorizedBy" value={SelectAuthorizedBy} onChange={(e) => setSelectAuthorizedBy(e.target.value)}>
                                                    <MenuItem value=""><em>None</em></MenuItem>
                                                    {authorizedByList.map((item) => (
                                                        <MenuItem key={item.id} value={item.id}>{item.name}</MenuItem>
                                                    ))}
                                                </Select>
                                            </FormControl>
                                        </div>
                                    </div>
                                </div>
                                <div className="col-sm-3">
                                    <div className="row">
                                        <div className="col-sm-6">
                                            <InputLabel>Ref. No.</InputLabel>
                                            <FormControl className="W-100">
                                                <TextField variant="outlined" size="small" />
                                            </FormControl>
                                        </div>
                                        <div className="col-sm-6" >
                                            <InputLabel>Date Of Adminission</InputLabel>
                                            <FormControl className="W-100">
                                                <TextField placeholder="DD-MM-YYYY HH:MM" variant="outlined" size="small" value={doa} InputProps={{ readOnly: true }} />
                                            </FormControl>
                                        </div>
                                    </div>
                                </div>

                                <div className="col-sm-3">
                                    <div className="row">
                                        <div className="col-sm-7">
                                            <Button size="small" variant="contained" color="primary" disabled style={{ width: "100%", marginTop: "20px" }}>Final Pending</Button>
                                        </div>
                                        <div className="col-sm-5">
                                            <Button size="small" variant="contained" onClick={handlelhmodal} color="primary" style={{ width: "100%", marginTop: "20px" }}>Advance</Button>
                                            <Modal
                                                open={open4}
                                                onClose={handleClose4}
                                                aria-labelledby="modal-modal-title1"
                                                aria-describedby="modal-modal-description1">
                                                <Box sx={LHstyle} className="ModelBoxx" style={{ padding: "10px;", height: "auto" }}>
                                                    <Typography id="modal-modal-title1" variant="h6" component="h2">
                                                        <h3 className="hd  text-primary" style={{ marginTop: "10px", marginBottom: "10px", width: "100% !important" }}>Advance Payment Details</h3>

                                                    </Typography>
                                                    <div style={{ textAlign: "right" }}>
                                                        <Button
                                                            onClick={handleCloselbh}
                                                            size="small"
                                                            style={{ marginRight: "10px" }}
                                                            variant="contained"
                                                            color="error"
                                                            startIcon={<FaRegWindowClose />}
                                                        >
                                                            Close
                                                        </Button>
                                                    </div>
                                                    <Divider style={{ border: "1px solid dimgray", marginTop: "5px" }} />

                                                    <DataGrid
                                                        rows={LbhistRows}
                                                        columns={labhistColumns}
                                                        autoHeight
                                                        //hideFooter
                                                        initialState={{
                                                            pagination: {
                                                                paginationModel: { pageSize: 10 }
                                                            }
                                                        }}
                                                        pageSizeOptions={[10, 20]}
                                                        //getRowId={getlbhRowId}
                                                        disableRowSelectionOnClick
                                                        sx={{
                                                            border: '1px solid #e0e0e0',
                                                            '& .group-header-row .MuiDataGrid-cell': {
                                                                padding: 0,
                                                                overflow: 'visible',
                                                                border: 'none',
                                                            },
                                                            '& .group-header-row': {
                                                                border: 'none',
                                                            },
                                                            '& .MuiDataGrid-columnHeaderTitle': {
                                                                fontWeight: 700, color: '#1976d2',
                                                            },
                                                        }}
                                                    />
                                                </Box>
                                            </Modal>


                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="col-sm-12" style={{ marginTop: "10px" }} >
                            <div className="row">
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
                            </div>
                        </div>

                        <Divider style={{ border: "1px solid dimgray", marginTop: "0px" }} />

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

                                        <div>
                                            <Button size="small" onClick={handlenewbilling} variant="contained" color="primary" id="newbtn" disabled={newbtnstatus} style={{ width: "15%", marginRight: 5 }}>New</Button>
                                            <Button size="small" variant="contained" id="viewbtn" disabled={viewbtnstatus} color="primary" style={{ width: "15%", marginRight: 5 }} onClick={handleFullBillView}>View</Button>
                                            <Button onClick={handleOpen3} size="small" variant="contained" color="primary" style={{ width: "30%", marginRight: 2 }} id="pay-save-button" disabled={paybtnstatus} >pay & save</Button>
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
                                                        <div className="col-sm-12" style={{ marginTop: "25px" }}>
                                                            <div className="row">
                                                                <div className="col-sm-2">
                                                                    <InputLabel>Bill Type</InputLabel>
                                                                    <FormControl size="small" className="W-100">
                                                                        <Select labelId="SelectBillTypeType" value={SelectBillTypeType} onChange={handleBillTypeChange}>
                                                                            <MenuItem value=""><em>None</em></MenuItem>
                                                                            {billTypeList.map((item) => (
                                                                                <MenuItem key={item.id} value={item.id}>{item.name}</MenuItem>
                                                                            ))}
                                                                        </Select>
                                                                    </FormControl>
                                                                </div>
                                                                <div className="col-sm-2">
                                                                    <InputLabel>Paymode Type</InputLabel>
                                                                    <FormControl size="small" className="W-100">
                                                                        <Select hidden labelId="SelectPaymodeTypeType" value={payModeDropdownValue} onChange={handlePayModeChange}>
                                                                            <MenuItem value=""><em>None</em></MenuItem>
                                                                            {effectivePayModeName && !(paymodeTypeList || []).some((x) => String(x.id) === String(effectivePayModeName)) && (
                                                                                <MenuItem value={effectivePayModeName}>{effectivePayModeName}</MenuItem>
                                                                            )}
                                                                            {paymodeTypeList.map((item) => (
                                                                                <MenuItem key={item.id} value={item.id}>{item.name}</MenuItem>
                                                                            ))}
                                                                        </Select>
                                                                        <br></br>
                                                                        <div style={{ marginTop: "-15px", marginRight: "-15px", marginLeft: "20px" }} className="col-sm-2">{effectivePayModeName}</div>

                                                                    </FormControl>
                                                                </div>
                                                                <div className="col-sm-2">
                                                                    <InputLabel>Cash Amount</InputLabel>
                                                                    <FormControl className="W-100">
                                                                        <TextField
                                                                            variant="outlined"
                                                                            size="small"
                                                                            type="number"
                                                                            value={cashAmount}
                                                                            onChange={(e) => handlePaymentAmountChange('cash', e.target.value)}
                                                                        />
                                                                    </FormControl>
                                                                </div>
                                                                <div className="col-sm-2">
                                                                    <InputLabel>Card Amount</InputLabel>
                                                                    <FormControl className="W-100">
                                                                        <TextField
                                                                            variant="outlined"
                                                                            size="small"
                                                                            type="number"
                                                                            value={cardAmount}
                                                                            onChange={(e) => handlePaymentAmountChange('card', e.target.value)}
                                                                        />
                                                                    </FormControl>
                                                                </div>
                                                                <div className="col-sm-2">
                                                                    <InputLabel>UPI Amount</InputLabel>
                                                                    <FormControl className="W-100">
                                                                        <TextField
                                                                            variant="outlined"
                                                                            size="small"
                                                                            type="number"
                                                                            value={upiAmount}
                                                                            onChange={(e) => handlePaymentAmountChange('upi', e.target.value)}
                                                                        />
                                                                    </FormControl>
                                                                </div>
                                                                <div className="col-sm-2">
                                                                    <InputLabel>Grand Total</InputLabel>
                                                                    <FormControl className="W-100">
                                                                        <TextField
                                                                            variant="outlined"
                                                                            size="small"
                                                                            type="number"
                                                                            disabled
                                                                            value={grossTotal}
                                                                            onChange={(e) => handlePaymentAmountChange('Total', e.target.value)}
                                                                        />
                                                                    </FormControl>
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <div className="col-sm-12" style={{ marginTop: "25px" }}>
                                                            <div className="row">
                                                                <div className="col-sm-3">
                                                                    <InputLabel>Bank Name</InputLabel>
                                                                    {/*<FormControl size="small" className="W-100">*/}
                                                                    {/*    <Select labelId="SelectBankNameType" value={SelectBankNameType} onChange={(e) => setSelectBankNameType(e.target.value)}>*/}
                                                                    {/*        <MenuItem value=""><em>None</em></MenuItem>*/}
                                                                    {/*        <MenuItem value={1} selected>Punjab Bank</MenuItem>*/}
                                                                    {/*        <MenuItem value={2} selected>Sbi</MenuItem>*/}
                                                                    {/*        <MenuItem value={3} selected>Hdfc</MenuItem>*/}
                                                                    {/*    </Select>*/}
                                                                    {/*</FormControl>*/}
                                                                    <TextField
                                                                        variant="outlined"
                                                                        size="small"
                                                                        value={bankNameText}
                                                                        onChange={(e) => setBankNameText(e.target.value)}
                                                                        disabled={!canEnterBankDetails}
                                                                    />

                                                                </div>
                                                                <div className="col-sm-3">
                                                                    <InputLabel className={hasUpiAmount ? 'Mandatory-text' : ''}>UPI</InputLabel>
                                                                    <FormControl size="small" className="W-100">
                                                                        <Select
                                                                            labelId="SelectUPITypeType"
                                                                            value={SelectUPITypeType}
                                                                            onChange={(e) => setSelectUPITypeType(e.target.value)}
                                                                            disabled={!canEnterUpiDetails}
                                                                            error={hasUpiAmount && !SelectUPITypeType}
                                                                        >
                                                                            <MenuItem value=""><em>None</em></MenuItem>
                                                                            {upiTypeList.map((item) => (
                                                                                <MenuItem key={item.id} value={item.id}>{item.name}</MenuItem>
                                                                            ))}
                                                                        </Select>
                                                                    </FormControl>
                                                                </div>
                                                                <div className="col-sm-3">
                                                                    <InputLabel className={(hasUpiAmount || hasCardAmount) ? 'Mandatory-text' : ''}>Transaction No</InputLabel>
                                                                    <FormControl className="W-100">
                                                                        <TextField
                                                                            variant="outlined"
                                                                            size="small"
                                                                            value={transactionNo}
                                                                            onChange={(e) => setTransactionNo(e.target.value)}
                                                                            disabled={!canEnterUpiDetails && !hasCardAmount}
                                                                            error={(hasUpiAmount || hasCardAmount) && !transactionNo.trim()}
                                                                        />
                                                                    </FormControl>
                                                                </div>
                                                                <div className="col-sm-3">

                                                                </div>
                                                            </div>
                                                        </div>
                                                        <Divider style={{ border: "1px solid dimgray", marginTop: "10px" }} />
                                                        <div className="col-sm-12 d-flex justify-content-end" style={{ marginTop: "10px" }}>
                                                            <Button
                                                                style={{ marginRight: "10px" }}
                                                                onClick={handlePaymentSave}
                                                                disabled={isSaving}
                                                                size="small"
                                                                variant="contained"
                                                                color="primary"
                                                                startIcon={<BiSolidSave />}
                                                            >
                                                                {isSaving ? 'Saving...' : 'Save'}
                                                            </Button>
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

export default AdvBillingCreate;
