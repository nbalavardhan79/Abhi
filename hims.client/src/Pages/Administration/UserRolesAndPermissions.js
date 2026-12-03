import { Link } from "react-router-dom";
import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import ExcelJS from "exceljs";
import Button from '@mui/material/Button';
import { BiSolidSave } from "react-icons/bi";
import { FaFilePdf } from "react-icons/fa";
import { FaFileExcel } from "react-icons/fa";
import TextField from '@mui/material/TextField';
import Autocomplete from '@mui/material/Autocomplete';
import FormControl from '@mui/material/FormControl';
import Box from '@mui/material/Box';
import FormGroup from '@mui/material/FormGroup';
import FormControlLabel from '@mui/material/FormControlLabel';
import Checkbox from '@mui/material/Checkbox';
import Accordion from '@mui/material/Accordion';
import AccordionSummary from '@mui/material/AccordionSummary';
import AccordionDetails from '@mui/material/AccordionDetails';
import { Divider } from '@mui/material';
import { MdExpandMore } from "react-icons/md";
import CommonToast, { useCommonToast } from '../../Components/CommonToast';

const permissionFields = [
    { key: 'isActive', label: 'Is Active' },
    { key: 'isView', label: 'View' },
    { key: 'isAdd', label: 'Add' },
    { key: 'isUpdate', label: 'Edit' },
    { key: 'isUpload', label: 'Upload' },
    { key: 'isDelete', label: 'Delete' },
    { key: 'uandR', label: 'U & R' },
    { key: 'isApprove', label: 'Approve' },
    { key: 'receiptView', label: 'Receipt View' },
    { key: 'downloadAsPDF', label: 'Download PDF' },
    { key: 'downloadAsExcel', label: 'Download Excel' },
    { key: 'downloadAsJson', label: 'Download Json' },
    { key: 'hospitalTypeField', label: 'HospTypeField' },
];

const UserRolesAndPermissions = () => {
    const [userOptions, setUserOptions] = useState([]);
    const [selectedUser, setSelectedUser] = useState(null);
    const [loadingUsers, setLoadingUsers] = useState(false);
    const [menuModules, setMenuModules] = useState([]);
    const [expandedModules, setExpandedModules] = useState([]);
    const [rowAllSelectionState, setRowAllSelectionState] = useState({});
    const [permissionState, setPermissionState] = useState({});
    const [isSaving, setIsSaving] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const { toastState, showToast, handleToastClose } = useCommonToast();

    const createDefaultPermissions = () => ({
        isActive: false,
        isView: false,
        isAdd: false,
        isUpdate: false,
        isDelete: false,
        isUpload: false,
        uandR: false,
        isApprove: false,
        hospitalTypeField: false,
        receiptView: false,
        downloadAsPDF: false,
        downloadAsExcel: false,
        downloadAsJson: false,
    });

    useEffect(() => {
        const fetchInitialData = async () => {
            setLoadingUsers(true);
            const loggedInUserName = localStorage.getItem("userName") || "";
            const loggedInUserRowId = localStorage.getItem("loggedInUserRowId") || "";

            try {
                const [usersResponse, modulesResponse] = await Promise.all([
                    axios.get('/api/RoleAndPermissions/Users'),
                    axios.get('/api/RoleAndPermissions/MenuModules'),
                ]);

                const options = Array.isArray(usersResponse.data)
                    ? usersResponse.data.map((user) => ({
                        id: user.id,
                        userId: user.userId,
                        label: user.userName ?? '',
                        module: user.module ?? '',
                    }))
                    : [];

                setUserOptions(options);
                const defaultUser = options.find((user) =>
                    user.label.toLowerCase() === loggedInUserName.toLowerCase() ||
                    String(user.id) === loggedInUserRowId
                ) ?? null;
                setSelectedUser(defaultUser);
                const modules = Array.isArray(modulesResponse.data) ? modulesResponse.data : [];
                setMenuModules(modules);
                setExpandedModules(modules.map((module) => module.id));
                setRowAllSelectionState({});
            } catch (error) {
                console.error('Error fetching users and menu modules for role and permissions:', error);
                setUserOptions([]);
                setMenuModules([]);
                setRowAllSelectionState({});
            } finally {
                setLoadingUsers(false);
            }
        };

        fetchInitialData();
    }, []);

    useEffect(() => {
        const loadPermissions = async () => {
            if (!selectedUser?.id) {
                setPermissionState({});
                setRowAllSelectionState({});
                return;
            }

            try {
                const response = await axios.get(`/api/RoleAndPermissions/UserPermissions/${selectedUser.id}`);
                const nextState = {};

                if (Array.isArray(response.data)) {
                    response.data.forEach((item) => {
                        const targetMenuId = item.menuItemRowId ?? item.menuMasterId;
                        nextState[targetMenuId] = {
                            isActive: item.isActive,
                            isView: item.isView,
                            isAdd: item.isAdd,
                            isUpdate: item.isUpdate,
                            isDelete: item.isDelete,
                            isUpload: item.isUpload,
                            uandR: item.uandR,
                            isApprove: item.isApprove,
                            hospitalTypeField: item.hospitalTypeField,
                            receiptView: item.receiptView,
                            downloadAsPDF: item.downloadAsPDF,
                            downloadAsExcel: item.downloadAsExcel,
                            downloadAsJson: item.downloadAsJson,
                        };
                    });
                }

                setPermissionState(nextState);
                setRowAllSelectionState(
                    Object.fromEntries(
                        Object.entries(nextState).map(([menuId, permissions]) => [
                            menuId,
                            permissionFields.every(({ key }) => Boolean(permissions[key])),
                        ])
                    )
                );
            } catch (error) {
                console.error('Error loading user permissions:', error);
                setPermissionState({});
                setRowAllSelectionState({});
            }
        };

        loadPermissions();
    }, [selectedUser]);

    const filteredModules = useMemo(() => {
        const normalizedSearch = searchTerm.trim().toLowerCase();
        if (!normalizedSearch) {
            return menuModules;
        }

        return menuModules
            .map((module) => {
                const moduleName = (module.menuName ?? '').toLowerCase();
                const children = Array.isArray(module.children) ? module.children : [];
                const filteredChildren = children.filter((child) =>
                    (child.menuName ?? '').toLowerCase().includes(normalizedSearch)
                );

                if (moduleName.includes(normalizedSearch)) {
                    return module;
                }

                if (filteredChildren.length > 0) {
                    return {
                        ...module,
                        children: filteredChildren,
                    };
                }

                return null;
            })
            .filter(Boolean);
    }, [menuModules, searchTerm]);

    const allChildMenuIds = useMemo(
        () => menuModules.flatMap((module) => (module.children || []).map((child) => child.id)),
        [menuModules]
    );

    const handleAccordionChange = (moduleId) => (_, isExpanded) => {
        setExpandedModules((current) =>
            isExpanded ? [...current, moduleId] : current.filter((id) => id !== moduleId)
        );
    };

    const handlePermissionChange = (menuId, field) => (event) => {
        const { checked } = event.target;
        setPermissionState((current) => {
            const nextPermissions = {
                ...createDefaultPermissions(),
                ...current[menuId],
                [field]: checked,
            };

            setRowAllSelectionState((currentRowState) => ({
                ...currentRowState,
                [menuId]: isAllPermissionsSelected(nextPermissions),
            }));

            return {
                ...current,
                [menuId]: nextPermissions,
            };
        });
    };

    const handleRowAllChange = (menuId) => (event) => {
        const { checked } = event.target;
        setRowAllSelectionState((current) => ({
            ...current,
            [menuId]: checked,
        }));
        setPermissionState((current) => {
            const nextPermissions = {
                ...createDefaultPermissions(),
                ...current[menuId],
            };

            permissionFields.forEach(({ key }) => {
                nextPermissions[key] = checked;
            });

            return {
                ...current,
                [menuId]: nextPermissions,
            };
        });
    };

    const handleHeaderAllChange = (event) => {
        const { checked } = event.target;

        setPermissionState((current) => {
            const nextState = { ...current };

            menuModules.forEach((module) => {
                const children = Array.isArray(module.children) ? module.children : [];
                children.forEach((child) => {
                    const nextPermissions = {
                        ...createDefaultPermissions(),
                        ...current[child.id],
                    };

                    permissionFields.forEach(({ key }) => {
                        nextPermissions[key] = checked;
                    });

                    nextState[child.id] = nextPermissions;
                });
            });

            return nextState;
        });

        setRowAllSelectionState((current) => {
            const nextState = { ...current };
            menuModules.forEach((module) => {
                const children = Array.isArray(module.children) ? module.children : [];
                children.forEach((child) => {
                    nextState[child.id] = checked;
                });
            });
            return nextState;
        });
    };

    const getCurrentPermissions = (menuId) => ({
        ...createDefaultPermissions(),
        ...permissionState[menuId],
    });

    const isAllPermissionsSelected = (permissions) =>
        permissionFields.every(({ key }) => Boolean(permissions[key]));

    const isAnyPermissionSelected = (permissions) =>
        permissionFields.some(({ key }) => permissions[key]);

    const getExportRows = () =>
        menuModules.flatMap((module) =>
            (module.children || []).map((child) => ({
                moduleName: module.menuName,
                menuName: child.menuName,
                permissions: getCurrentPermissions(child.id),
            }))
        );

    const isHeaderAllChecked =
        allChildMenuIds.length > 0
        && allChildMenuIds.every((menuId) => isAllPermissionsSelected(getCurrentPermissions(menuId)));

    const handleSave = async () => {
        if (!selectedUser?.id) {
            showToast('Please select a user first.', 'warning');
            return;
        }

        const childMenus = menuModules.flatMap((module) => module.children || []);
        const selectedPermissions = childMenus
            .map((child) => {
                const currentPermissions = getCurrentPermissions(child.id);
                if (!isAnyPermissionSelected(currentPermissions)) {
                    return null;
                }

                return {
                    menuMasterId: child.id,
                    menuItemRowId: child.menuItemRowId ?? child.id,
                    isActive: currentPermissions.isActive,
                    isView: currentPermissions.isView,
                    isAdd: currentPermissions.isAdd,
                    isUpdate: currentPermissions.isUpdate,
                    isDelete: currentPermissions.isDelete,
                    isUpload: currentPermissions.isUpload,
                    uandR: currentPermissions.uandR,
                    isApprove: currentPermissions.isApprove,
                    hospitalTypeField: currentPermissions.hospitalTypeField,
                    receiptView: currentPermissions.receiptView,
                    downloadAsPDF: currentPermissions.downloadAsPDF,
                    downloadAsExcel: currentPermissions.downloadAsExcel,
                    downloadAsJson: currentPermissions.downloadAsJson,
                };
            })
            .filter(Boolean);

        if (selectedPermissions.length === 0) {
            showToast('Please select at least one permission before saving.', 'warning');
            return;
        }

        const UserRolesAndPermissions = {
            userId: selectedUser.id,
            loggedInUserId: localStorage.getItem("loggedInUserRowId") ? Number(localStorage.getItem("loggedInUserRowId")) : null,
            permissions: selectedPermissions,
        };

        setIsSaving(true);
        try {
            const response = await axios.post('/api/RoleAndPermissions/SavePermissions', UserRolesAndPermissions);
            showToast(response.data?.message || 'Permissions saved successfully.', 'success');
        } catch (error) {
            showToast(error.response?.data?.message || 'Unable to save permissions.', 'error');
        } finally {
            setIsSaving(false);
        }
    };

    const handleDownloadPdf = () => {
        if (!selectedUser?.id) {
            showToast('Please select a user first.', 'warning');
            return;
        }

        const exportRows = getExportRows();

        const doc = new jsPDF({
            orientation: 'landscape',
            unit: 'pt',
            format: 'a4',
        });

        const permissionLabels = permissionFields.map(({ key, label }) => ({
            key,
            label,
        }));

        const pageWidth = doc.internal.pageSize.getWidth();
        const pageHeight = doc.internal.pageSize.getHeight();
        const margin = 24;
        doc.setDrawColor(0, 0, 0);
        doc.rect(margin, margin, pageWidth - (margin * 2), pageHeight - (margin * 2));

        doc.setFontSize(14);
        doc.setFont(undefined, 'bold');
        doc.text('USER ROLES AND PERMISSION', pageWidth / 2, 44, { align: 'center' });
        doc.setFont(undefined, 'normal');
        doc.setFontSize(10);
        doc.text(`UserName : ${selectedUser.label || ''}`, 40, 66);
        doc.text(`Module : ${selectedUser.module || ''}`, 40, 82);
        doc.setFont(undefined, 'bold');
        doc.text('Module Wise Roles & Permissions', 40, 102);
        doc.setFont(undefined, 'normal');

        autoTable(doc, {
            startY: 112,
            head: [[
                'Module',
                'Menu',
                ...permissionLabels.map(({ label }) => label),
            ]],
            body: exportRows.map(({ moduleName, menuName, permissions }) => ([
                moduleName,
                menuName,
                ...permissionLabels.map(({ key }) => permissions[key] ? 'Yes' : 'No'),
            ])),
            styles: {
                fontSize: 8,
                cellPadding: 4,
                valign: 'middle',
            },
            headStyles: {
                fillColor: [41, 98, 255],
            },
        });

        const safeUserName = (selectedUser.label || 'User').replace(/[\\/:*?"<>|]/g, '_');
        doc.save(`${safeUserName}_RolesAndPermissions.pdf`);
    };

    const handleDownloadExcel = async () => {
        if (!selectedUser?.id) {
            showToast('Please select a user first.', 'warning');
            return;
        }

        try {
            const exportRows = getExportRows();
            const workbook = new ExcelJS.Workbook();
            const worksheet = workbook.addWorksheet('RolesPermissions');
            const headerRow = ['Module', 'Menu', ...permissionFields.map(({ label }) => label)];
            const startColumnIndex = 2;
            const titleRowIndex = 2;
            const userRowIndex = 3;
            const moduleRowIndex = 4;
            const subTitleRowIndex = 5;
            const headerRowIndex = 6;
            const dataRowStartIndex = 7;
            const lastColumnIndex = startColumnIndex + headerRow.length - 1;
            const lastDataRowIndex = Math.max(dataRowStartIndex, dataRowStartIndex + exportRows.length - 1);
            const blueFill = {
                type: 'pattern',
                pattern: 'solid',
                fgColor: { argb: 'FF2F5FD0' },
            };
            const borderStyle = {
                top: { style: 'thin', color: { argb: 'FF000000' } },
                left: { style: 'thin', color: { argb: 'FF000000' } },
                bottom: { style: 'thin', color: { argb: 'FF000000' } },
                right: { style: 'thin', color: { argb: 'FF000000' } },
            };

            worksheet.mergeCells(titleRowIndex, startColumnIndex, titleRowIndex, lastColumnIndex);
            worksheet.mergeCells(userRowIndex, startColumnIndex, userRowIndex, lastColumnIndex);
            worksheet.mergeCells(moduleRowIndex, startColumnIndex, moduleRowIndex, lastColumnIndex);
            worksheet.mergeCells(subTitleRowIndex, startColumnIndex, subTitleRowIndex, lastColumnIndex);

            worksheet.getCell(titleRowIndex, startColumnIndex).value = 'USER ROLES AND PERMISSION';
            worksheet.getCell(userRowIndex, startColumnIndex).value = `UserName : ${selectedUser.label || ''}`;
            worksheet.getCell(moduleRowIndex, startColumnIndex).value = `Module : ${selectedUser.module || ''}`;
            worksheet.getCell(subTitleRowIndex, startColumnIndex).value = 'Module Wise Roles & Permissions';

            headerRow.forEach((value, index) => {
                worksheet.getCell(headerRowIndex, startColumnIndex + index).value = value;
            });

            exportRows.forEach(({ moduleName, menuName, permissions }, rowOffset) => {
                const rowIndex = dataRowStartIndex + rowOffset;
                worksheet.getCell(rowIndex, startColumnIndex).value = moduleName;
                worksheet.getCell(rowIndex, startColumnIndex + 1).value = menuName;

                permissionFields.forEach(({ key }, permissionIndex) => {
                    worksheet.getCell(rowIndex, startColumnIndex + 2 + permissionIndex).value = permissions[key] ? 'Yes' : 'No';
                });
            });

            worksheet.getColumn(1).width = 4;
            worksheet.getColumn(2).width = 18;
            worksheet.getColumn(3).width = 22;
            for (let columnIndex = 4; columnIndex <= lastColumnIndex; columnIndex += 1) {
                worksheet.getColumn(columnIndex).width = 14;
            }

            worksheet.getRow(titleRowIndex).height = 22;
            worksheet.getRow(headerRowIndex).height = 20;

            worksheet.getCell(titleRowIndex, startColumnIndex).font = { bold: true, size: 14 };
            worksheet.getCell(titleRowIndex, startColumnIndex).alignment = { horizontal: 'center', vertical: 'middle' };
            worksheet.getCell(userRowIndex, startColumnIndex).font = { bold: true, size: 10 };
            worksheet.getCell(moduleRowIndex, startColumnIndex).font = { bold: true, size: 10 };
            worksheet.getCell(subTitleRowIndex, startColumnIndex).font = { bold: true, size: 10 };

            for (let rowIndex = titleRowIndex; rowIndex <= lastDataRowIndex; rowIndex += 1) {
                for (let columnIndex = startColumnIndex; columnIndex <= lastColumnIndex; columnIndex += 1) {
                    const cell = worksheet.getCell(rowIndex, columnIndex);
                    cell.border = borderStyle;
                    cell.alignment = {
                        vertical: 'middle',
                        horizontal: rowIndex >= headerRowIndex ? 'left' : (rowIndex === titleRowIndex ? 'center' : 'left'),
                        wrapText: true,
                    };
                }
            }

            for (let columnIndex = startColumnIndex; columnIndex <= lastColumnIndex; columnIndex += 1) {
                const cell = worksheet.getCell(headerRowIndex, columnIndex);
                cell.fill = blueFill;
                cell.font = { bold: true, color: { argb: 'FFFFFFFF' }, size: 10 };
                cell.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
            }

            worksheet.autoFilter = {
                from: { row: headerRowIndex, column: startColumnIndex },
                to: { row: headerRowIndex, column: lastColumnIndex },
            };

            const safeUserName = (selectedUser.label || 'User').replace(/[\\/:*?"<>|]/g, '_');
            const buffer = await workbook.xlsx.writeBuffer();
            const blob = new Blob([buffer], {
                type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            });
            const url = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = `${safeUserName}_RolesAndPermissions.xlsx`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            window.URL.revokeObjectURL(url);
        } catch (error) {
            console.error('Error generating Excel file:', error);
            showToast('Unable to download Excel file.', 'error');
        }
    };

    const renderPermissionRow = (menuId, menuName, keyPrefix) => {
        const currentPermissions = getCurrentPermissions(menuId);
        const isRowAllChecked = Boolean(rowAllSelectionState[menuId] ?? isAllPermissionsSelected(currentPermissions));
        const rightActionColumnWidth = '68px';
        const compactLabelStyle = {
            marginRight: '8px',
            marginLeft: '0',
        };
        const compactTypographySx = {
            fontSize: '0.82rem',
        };

        return (
            <div
                key={keyPrefix}
                style={{
                    display: 'grid',
                    gridTemplateColumns: `180px 1fr ${rightActionColumnWidth}`,
                    alignItems: 'center',
                    borderTop: '1px solid #ddd',
                    minHeight: '40px'
                }}
            >
                <div style={{ padding: '8px 12px' }}>{menuName}</div>
                <FormGroup row style={{ padding: '8px 0', display: 'flex', alignItems: 'center', width: '100%' }}>
                    {permissionFields.map(({ key, label }) => (
                        <FormControlLabel
                            key={`${menuId}-${key}`}
                            style={compactLabelStyle}
                            slotProps={{ typography: { sx: compactTypographySx } }}
                            control={<Checkbox size="small" sx={{ padding: '4px' }} checked={currentPermissions[key]} onChange={handlePermissionChange(menuId, key)} />}
                            label={label}
                        />
                    ))}
                </FormGroup>
                <div
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        minHeight: '100%',
                        borderLeft: '1px solid #c7c7c7'
                    }}
                >
                    <Checkbox size="small" sx={{ padding: '4px' }} checked={isRowAllChecked} onChange={handleRowAllChange(menuId)} />
                </div>
            </div>
        );
    };

    return (
        <>
            <CommonToast toastState={toastState} onClose={handleToastClose} />
            <div className="right-content">
                <div className="breadcrumb flat" style={{ marginBottom: "0px" }}>
                    <Link href="#">Home</Link>
                    <Link href="#">Administration</Link>
                    <Link href="#" className="active">Roles & Permissions</Link>
                </div>

                <div className="col-sm-12">
                    <div className="card shadow border-0">
                        <div className="row">
                            <div className="col-sm-6">
                                <h3 className="hd" style={{ marginTop: "10px", marginBottom: "10px", width: "100% !important" }}>Roles & Permissions</h3>
                            </div>
                            <div className="col-sm-6 d-flex justify-content-end mb-2" >
                                <Button size="small" variant="outlined" color="error" startIcon={<FaFilePdf />} onClick={handleDownloadPdf}>Download as Pdf</Button> &nbsp;&nbsp;
                                <Button size="small" variant="outlined" color="success" startIcon={<FaFileExcel />} onClick={handleDownloadExcel}>Download as Excel</Button> &nbsp;&nbsp;
                                <Button size="small" variant="contained" color="success" style={{ marginRight: "10px" }} startIcon={<BiSolidSave />} onClick={handleSave} disabled={isSaving}>
                                    {isSaving ? 'Saving...' : 'Save'}
                                </Button>

                            </div>
                        </div>
                        <Divider style={{ border: "1px solid dimgray" }} />

                        <div className="row" style={{ marginTop: "10px" }}>
                            <div className="col-sm-3">
                                <Autocomplete
                                    disablePortal
                                    options={userOptions}
                                    size='small'
                                    loading={loadingUsers}
                                    value={selectedUser}
                                    onChange={(_, value) => setSelectedUser(value)}
                                    isOptionEqualToValue={(option, value) => option.id === value.id}
                                    renderInput={(params) => <TextField {...params} label="Select User" />}
                                />
                            </div>
                            <div className="col-sm-3">
                                <FormControl className="W-100">
                                    <TextField
                                        label="Module"
                                        variant="outlined"
                                        size="small"
                                        disabled
                                        value={selectedUser?.module ?? ''}
                                    />
                                </FormControl>
                            </div>
                            <div className="col-sm-3">
                                <FormControl className="W-100">
                                    <TextField
                                        label="Search"
                                        variant="outlined"
                                        size="small"
                                        value={searchTerm}
                                        onChange={(event) => setSearchTerm(event.target.value)}
                                    />
                                </FormControl>
                            </div>
                        </div>
                        <div className="col-sm-12">
                            <div
                                style={{
                                    display: 'grid',
                                    gridTemplateColumns: '1fr 68px',
                                    alignItems: 'stretch',
                                    marginTop: '10px',
                                    marginBottom: '10px'
                                }}
                            >
                                <h3 className="hd" style={{ margin: 0 }}>Module wise roles & Permissions</h3>
                                <div
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        gap: '4px',
                                        borderLeft: '1px solid #c7c7c7'
                                    }}
                                >
                                    <span style={{ fontSize: '0.9rem' }}>All</span>
                                    <Checkbox
                                        size="small"
                                        sx={{ padding: '4px' }}
                                        checked={isHeaderAllChecked}
                                        onChange={handleHeaderAllChange}
                                    />
                                </div>
                            </div>
                            <Box style={{ minHeight: 'auto', minWidth: '100%', border: '1px solid #ccc', overflow: 'scroll' }}>
                                {filteredModules.length > 0 ? filteredModules.map((module) => {
                                    const children = Array.isArray(module.children) ? module.children : [];

                                    return (
                                        <Accordion
                                            key={module.id}
                                            expanded={expandedModules.includes(module.id)}
                                            onChange={handleAccordionChange(module.id)}
                                            disableGutters
                                            elevation={0}
                                            sx={{ borderBottom: '1px solid #ddd' }}
                                        >
                                            <AccordionSummary expandIcon={<MdExpandMore />} sx={{ backgroundColor: '#fafafa' }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', width: '100%' }}>
                                                    <h2 className="hd text-left" style={{ margin: 0, flex: 1 }}>{module.menuName}</h2>
                                                </div>
                                            </AccordionSummary>
                                            <AccordionDetails>
                                                <div className="col-sm-12" style={{ marginTop: '10px', paddingLeft: 0, paddingRight: 0 }}>
                                                    <div style={{ border: '1px solid #ddd', marginBottom: '16px' }}>
                                                        {children.length > 0 ? (
                                                            children.map((child) => renderPermissionRow(child.id, child.menuName, `child-${child.id}`))
                                                        ) : (
                                                            <div style={{ padding: '12px', borderTop: '1px solid #ddd' }}>No child menus found.</div>
                                                        )}
                                                    </div>
                                                </div>
                                            </AccordionDetails>
                                        </Accordion>
                                    );
                                }) : (
                                    <div style={{ padding: '16px', textAlign: 'center' }}>No matching menus found.</div>
                                )}
                            </Box>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default UserRolesAndPermissions;
