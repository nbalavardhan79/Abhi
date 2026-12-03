import * as React from 'react';
import { useEffect, useState } from 'react';
import axios from 'axios';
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
import { DataGrid } from '@mui/x-data-grid';
import { BsBuildingAdd } from 'react-icons/bs';
import { FaRegWindowClose } from 'react-icons/fa';
import { GrEdit } from 'react-icons/gr';
import { BiSolidSave } from 'react-icons/bi';
import CommonToast, { useCommonToast } from '../../Components/CommonToast';

const NEW_PARENT_OPTION = 'NEW_PARENT';
const NEW_SUBMENU_OPTION = 'NEW_SUBMENU';

export const options = {
    legend: {
        position: "right",
        alignment: "center",
        textStyle: {
            color: "#233238",
            fontSize: 13,
        },
    },
    'chartArea': { 'width': '100%', 'height': '68%' },
    colors: ["#5e37ed", "#e8a333", "#d97b41", "#1da256"],
};

const modalStyle = {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    width: 1100,
    maxHeight: '48vh',
    overflow: 'auto',
    bgcolor: 'background.paper',
    border: '1px solid #ddd',
    boxShadow: 24,
    p: 2,
};

const MenuManagement = () => {

    const style = {
        position: 'absolute',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        width: 1100,
        height: '280px !important',
        bgcolor: 'background.paper',
        border: '1px solid #ddd',
        boxShadow: 24,
        p: 2,
    };

    const [SelectModuleType, setSelectModuleType] = useState('');
    const [SelectDesignationType, setSelectDesignationType] = useState('');
    const [SelectDepartmentType, setSelectDepartmentType] = useState('');
    const [SelectHospitalType, setSelectHospitalType] = useState('');
    const [SelectEmpStatus, setSelectEmpStatus] = useState('');
    const [showPassword, setShowPassword] = React.useState(false);
    const handleClickShowPassword = () => setShowPassword((show) => !show);

    const handleMouseDownPassword = (event) => {
        event.preventDefault();
    };

    const handleMouseUpPassword = (event) => {
        event.preventDefault();
    };

    const [allMenus, setAllMenus] = useState([]);
    const [loading, setLoading] = useState(false);
    const [openCreateModal, setOpenCreateModal] = useState(false);
    const [saving, setSaving] = useState(false);
    const { toastState, showToast, handleToastClose } = useCommonToast();

    const [selectedMainMenuId, setSelectedMainMenuId] = useState('');
    const [selectedSubMenuId, setSelectedSubMenuId] = useState('');
    const [menuName, setMenuName] = useState('');
    const [menuUrl, setMenuUrl] = useState('');
    const [menuSeqNo, setMenuSeqNo] = useState('');
    const [menuModuleType, setMenuModuleType] = useState('');
    const [menuColumnType, setMenuColumnType] = useState('');
    const [globalMenuName, setGlobalMenuName] = useState('');
    const [menuIconStyle, setMenuIconStyle] = useState('');
    const [isActive, setIsActive] = useState('1');

    const [filterMainMenu, setFilterMainMenu] = useState('');
    const [filterSubMenu, setFilterSubMenu] = useState('');
    const [filterModuleType, setFilterModuleType] = useState('');
    const [searchText, setSearchText] = useState('');

    const fetchMenus = async () => {
        setLoading(true);
        try {
            const response = await axios.get('/api/MenuManagement/GetAllMenu');
            setAllMenus(Array.isArray(response.data) ? response.data : []);
        } catch (error) {
            console.error('Error fetching menus:', error);
            setAllMenus([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMenus();
        const intervalId = setInterval(fetchMenus, 60000);
        return () => clearInterval(intervalId);
    }, []);

    const resetForm = () => {
        setSelectedMainMenuId('');
        setSelectedSubMenuId('');
        setMenuName('');
        setMenuUrl('');
        setMenuSeqNo('');
        setMenuModuleType('');
        setMenuColumnType('');
        setGlobalMenuName('');
        setMenuIconStyle('');
        setIsActive('1');
    };

    const handleOpenCreateModal = () => {
        resetForm();
        setEditMode(false);
        setEditId(null);
        setisupdatingSubMenu(false);
        setisupdatingparentMenu(false);
        setOpenCreateModal(true);
        
    };

    const handleCloseCreateModal = () => {
        setOpenCreateModal(false);
        setEditMode(false);
        setEditId(null);
    };

    const handleMainMenuChange = (event) => {
        const { value } = event.target;

        setSelectedMainMenuId(value);
        setSelectedSubMenuId(
            value && value !== NEW_PARENT_OPTION ? NEW_SUBMENU_OPTION : ''
        );
    };

    const mainMenuOptions = allMenus.filter((menu) => menu.parentid == null);
    const canSelectSubMenu = Boolean(selectedMainMenuId && selectedMainMenuId !== NEW_PARENT_OPTION);
    const shouldShowSubMenu = canSelectSubMenu;
    const shouldShowColumnType = !canSelectSubMenu;
    const subMenuOptions = 
        canSelectSubMenu
        ? allMenus.filter((menu) => menu.parentid === Number(selectedMainMenuId))
        : [];

    const filteredSubMenuOptions = allMenus.filter((menu) => {
        if (!filterMainMenu) {
            return menu.submenuid == null && menu.parentid != null;
        }
        return menu.mainmenuid === Number(filterMainMenu) && menu.submenuid == null && menu.parentid != null;
    });

    const MenuCreateDetails = () => ({
        parentId: selectedMainMenuId === NEW_PARENT_OPTION
            ? null
            : selectedSubMenuId && selectedSubMenuId !== NEW_SUBMENU_OPTION
                ? Number(selectedSubMenuId)
                : selectedMainMenuId
                    ? Number(selectedMainMenuId)
                    : null,
        menuName: menuName.trim(),
        menuUrl: menuUrl.trim() || null,
        menuSeqNo: menuSeqNo ? Number(menuSeqNo) : null,
        menuModuleType: menuModuleType ? Number(menuModuleType) : null,
        menuColumnType: menuColumnType ? Number(menuColumnType) : null,
        globalMenuName: globalMenuName.trim() || null,
        menuIconStyle: menuIconStyle.trim() || null,
        isActive: isActive === '1',
    });

    const MenuUpdateDetails = () => ({
        id: editId,
        parentId: updatingrowParentId,
        menuName: menuName.trim(),
        menuUrl: menuUrl.trim() || null,
        menuSeqNo: menuSeqNo ? Number(menuSeqNo) : null,
        menuModuleType: menuModuleType ? Number(menuModuleType) : null,
        menuColumnType: menuColumnType ? Number(menuColumnType) : null,
        globalMenuName: globalMenuName.trim() || null,
        menuIconStyle: menuIconStyle.trim() || null,
        isActive: isActive === '1',
    });

    const handleSave = async () => {
        if (!menuName.trim()) {
            showToast('Menu Name is required.', 'warning');
            return;
        }

        setSaving(true);

        try {
            const response = await axios.post('/api/MenuManagement/AddMenuMaster', MenuCreateDetails());
            handleCloseCreateModal();
            showToast(response.data?.message || 'Menu item added successfully.', 'success');
            await fetchMenus();
        } catch (error) {
            showToast(error.response?.data?.message ?? 'Failed to save.', 'error');
        } finally {
            setSaving(false);
        }
    };


    const [isupdatingSubMenu, setisupdatingSubMenu] = useState('');
    const [isupdatingparentMenu, setisupdatingparentMenu] = useState('');
    const [updatingrowParentId, setupdatingrowParentId] = useState('');

    const handleUpdate = async () => {
        if (!menuName.trim()) {
            showToast('Menu Name is required.', 'warning');
            return;
        }

        setSaving(true);
        try {
            const response = await axios.put(`/api/MenuManagement/UpdateMenuMaster/${editId}`, MenuUpdateDetails());
            handleCloseCreateModal();
            showToast(response.data?.message || 'Menu item updated successfully.', 'success');
            await fetchMenus();
        } catch (error) {
            showToast(error.response?.data?.message ?? 'Failed to update.', 'error');
        } finally {
            setSaving(false);
        }
    };


    
    const search = searchText.trim().toLowerCase();

    const [editMode, setEditMode] = useState(false);
    const [editId,   setEditId]   = useState(null);

    const handleEditClick = async (row) => {
        try {
            const response = await axios.put(`/api/MenuManagement/Editrow/${row.id}`);
            const data = response.data;

            setEditId(data.id);
            setEditMode(true);
            setSelectedMainMenuId(data.mainmenuid ? String(data.mainmenuid) : '');
            setSelectedSubMenuId(data.submenuid   ? String(data.submenuid)  : '');
            setupdatingrowParentId(data.parentid);
            setisupdatingSubMenu(data.parentid ? true : false);
            setisupdatingparentMenu(data.parentid ? false : true);
            setMenuName(data.menuname       ?? '');
            setMenuUrl(data.url             ?? '');
            setMenuSeqNo(data.sno           != null ? String(data.sno)        : '');
            setMenuModuleType(data.moduletype != null ? String(data.moduletype) : '');
            setMenuColumnType(data.columnno  != null ? String(data.columnno)   : '');
            setGlobalMenuName(data.globalmenuname ?? '');
            setMenuIconStyle(data.menuiconstyle   ?? '');
            setIsActive(data.isactive ? '1' : '0');
            setOpenCreateModal(true);
        } catch (err) {
            console.error('Error fetching menu for edit:', err);
            showToast("Failed to load menu details", "error");
        }
    };
    const filteredMenus = allMenus.filter((menu) => {
        const selectedMainMenuId = filterMainMenu ? Number(filterMainMenu) : null;
        const selectedSubMenuId = filterSubMenu ? Number(filterSubMenu) : null;
        const matchesMainMenu = !selectedMainMenuId
            || menu.id === selectedMainMenuId
            || menu.mainmenuid === selectedMainMenuId
            || menu.parentid === selectedMainMenuId;
        const matchesSubMenu = !selectedSubMenuId
            || menu.id === selectedSubMenuId
            || menu.submenuid === selectedSubMenuId
            || menu.parentid === selectedSubMenuId;
        const matchesModuleType = !filterModuleType || menu.moduletype === Number(filterModuleType);
        const matchesSearch = !search || (menu.menuname ?? '').toLowerCase().includes(search);

        return matchesMainMenu && matchesSubMenu && matchesModuleType && matchesSearch;
    });

    const columns = [
        { field: 'id', headerName: 'dbrowId', flex: 1, minWidth: 150 },
        { field: 'menuname', headerName: 'Menu Name', flex: 1, minWidth: 150 },
        { field: 'parentname', headerName: 'Main Menu', flex: 1, minWidth: 150 },
        { field: 'subparentname', headerName: 'Sub Menu', flex: 1, minWidth: 150 },
        { field: 'sno', headerName: 'S.No', width: 90 },
        {
            field: 'moduletype',
            headerName: 'Module Type',
            width: 110,
            renderCell: ({ value }) => (value === 1 ? 'Module' : value === 2 ? 'Report' : '-'),
        },
        { field: 'columnno', headerName: 'Column No', width: 100 },
        { field: 'url', headerName: 'URL', flex: 1, minWidth: 160 },
        {
            field: 'isactive',
            headerName: 'Active',
            width: 90,
            renderCell: ({ value }) => (
                <span style={{ color: value ? 'green' : 'red' }}>{value ? 'Yes' : 'No'}</span>
            ),
        },
        {
            field: 'actions',
            headerName: 'Action',
            width: 75,
            sortable: false,
            renderCell: ({ row }) => (
                <IconButton size="small" color="warning" title="Edit" aria-label="Edit"
                    onClick={() => handleEditClick(row)}>
                    <GrEdit />
                </IconButton>
            ),
        },
    ];

    return (
        <div className="right-content">
            <CommonToast toastState={toastState} onClose={handleToastClose} centered />
            <div className="col-sm-12" style={{ width: '90%' }}>
                <div className="card shadow border-0">
                    <div className="row">
                        <div className="col-sm-6">
                            <h3 className="hd" style={{ marginTop: '10px', marginBottom: '10px' }}>Menu List</h3>
                        </div>
                        <div className="col-sm-6 d-flex justify-content-end mb-2">
                            <Button
                                onClick={handleOpenCreateModal}
                                size="small"
                                variant="outlined"
                                color="primary"
                                startIcon={<BsBuildingAdd />}
                            >
                                Create Menu
                            </Button>

                            <Modal open={openCreateModal} onClose={handleCloseCreateModal}>
                                <Box sx={modalStyle} className="ModelBoxx">
                                    <Typography  variant="h6" component="h2">
                                        <h3 className="hd" style={{ marginTop: '10px', marginBottom: '10px' }}>{editMode ? 'Edit Menu' : 'Menu Creation'}</h3>
                                    </Typography>
                                    <Divider style={{ border: '1px solid dimgray', marginTop: '5px' }} />
                                    <Typography id="modal-modal-description1" sx={{ mt: 2 }}>
                                        <div className="col-sm-12">
                                            <div className="row">
                                                <div className="col-sm-4">
                                                    <FormControl size="small" className="W-100">
                                                        <InputLabel id="lbl-parent">Main Menu Name</InputLabel>
                                                        <Select
                                                            labelId="lbl-parent"
                                                            value={selectedMainMenuId}
                                                            label="Main Menu Name"
                                                            onChange={handleMainMenuChange}
                                                            disabled={isupdatingparentMenu || isupdatingSubMenu}
                                                        >
                                                            <MenuItem value=""><em>Select</em></MenuItem>
                                                            {!editMode && <MenuItem value={NEW_PARENT_OPTION}>New Parent</MenuItem>}
                                                            {mainMenuOptions.map((menu) => (
                                                                <MenuItem key={menu.id} value={menu.id}>{menu.menuname}</MenuItem>
                                                            ))}
                                                        </Select>
                                                    </FormControl>
                                                </div>
                                                { (
                                                    <div className="col-sm-4">
                                                        <FormControl size="small" className="W-100">
                                                            <InputLabel id="lbl-sub">Sub Menu Name</InputLabel>
                                                            <Select
                                                                labelId="lbl-sub"
                                                                value={selectedSubMenuId}
                                                                label="Sub Menu Name"
                                                                disabled={!shouldShowSubMenu || isupdatingSubMenu || isupdatingparentMenu}
                                                                onChange={(event) => setSelectedSubMenuId(event.target.value)}
                                                            >
                                                                {!editMode && <MenuItem value={NEW_SUBMENU_OPTION}>New Sub Menu</MenuItem>}
                                                                {subMenuOptions.map((menu) => (
                                                                    <MenuItem key={menu.id} value={menu.id}>{menu.menuname}</MenuItem>
                                                                ))}
                                                            </Select>
                                                        </FormControl>
                                                    </div>
                                                )}
                                                <div className="col-sm-4">
                                                    <FormControl className="W-100">
                                                        <TextField
                                                            label="Menu Name"
                                                            variant="outlined"
                                                            size="small"
                                                            value={menuName}
                                                            onChange={(event) => setMenuName(event.target.value)}
                                                        />
                                                    </FormControl>
                                                </div>
                                                <div className="col-sm-5" style={{ marginTop: '20px' }}>
                                                    <FormControl className="W-100">
                                                        <TextField
                                                            label="URL"
                                                            variant="outlined"
                                                            size="small"
                                                            value={menuUrl}
                                                            onChange={(event) => setMenuUrl(event.target.value)}
                                                        />
                                                    </FormControl>
                                                </div>
                                                <div className="col-sm-1" style={{ marginTop: '20px' }}>
                                                    <FormControl className="W-100">
                                                        <TextField
                                                            label="S.No"
                                                            type="number"
                                                            variant="outlined"
                                                            size="small"
                                                            value={menuSeqNo}
                                                            onChange={(event) => setMenuSeqNo(event.target.value)}
                                                        />
                                                    </FormControl>
                                                </div>
                                                <div className="col-sm-3" style={{ marginTop: '20px' }}>
                                                    <FormControl size="small" className="W-100">
                                                        <InputLabel id="lbl-modtype">Module Type</InputLabel>
                                                        <Select
                                                            labelId="lbl-modtype"
                                                            value={menuModuleType}
                                                            label="Module Type"
                                                            onChange={(event) => setMenuModuleType(event.target.value)}
                                                        >
                                                            <MenuItem value=""><em>None</em></MenuItem>
                                                            <MenuItem value={1}>Module</MenuItem>
                                                            <MenuItem value={2}>Report</MenuItem>
                                                        </Select>
                                                    </FormControl>
                                                </div>
                                                {shouldShowColumnType && (
                                                    <div className="col-sm-3" style={{ marginTop: '20px' }}>
                                                        <FormControl size="small" className="W-100">
                                                            <InputLabel id="lbl-coltype">Column Type</InputLabel>
                                                            <Select
                                                                labelId="lbl-coltype"
                                                                value={menuColumnType}
                                                                label="Column Type"
                                                                onChange={(event) => setMenuColumnType(event.target.value)}
                                                            >
                                                                <MenuItem value=""><em>None</em></MenuItem>
                                                                <MenuItem value={1}>1</MenuItem>
                                                                <MenuItem value={2}>2</MenuItem>
                                                                <MenuItem value={3}>3</MenuItem>
                                                            </Select>
                                                        </FormControl>
                                                    </div>
                                                )}
                                                <div className="col-sm-4" style={{ marginTop: '20px' }}>
                                                    <FormControl className="W-100">
                                                        <TextField
                                                            label="Global Name"
                                                            variant="outlined"
                                                            size="small"
                                                            value={globalMenuName}
                                                            onChange={(event) => setGlobalMenuName(event.target.value)}
                                                        />
                                                    </FormControl>
                                                </div>
                                                <div className="col-sm-4" style={{ marginTop: '20px' }}>
                                                    <FormControl className="W-100">
                                                        <TextField
                                                            label="Menu Icon Style"
                                                            variant="outlined"
                                                            size="small"
                                                            value={menuIconStyle}
                                                            onChange={(event) => setMenuIconStyle(event.target.value)}
                                                        />
                                                    </FormControl>
                                                </div>
                                                <div className="col-sm-4" style={{ marginTop: '20px' }}>
                                                    <FormControl size="small" className="W-100">
                                                        <InputLabel id="lbl-active">Is Active</InputLabel>
                                                        <Select
                                                            labelId="lbl-active"
                                                            value={isActive}
                                                            label="Is Active"
                                                            onChange={(event) => setIsActive(event.target.value)}
                                                        >
                                                            <MenuItem value="1">True</MenuItem>
                                                            <MenuItem value="0">False</MenuItem>
                                                        </Select>
                                                    </FormControl>
                                                </div>
                                            </div>
                                            <Divider style={{ border: '1px solid dimgray', marginTop: '10px' }} />
                                            <div className="col-sm-12 d-flex justify-content-end" style={{ marginTop: '10px' }}>
                                                {!editMode && (
                                                    <Button
                                                        size="small"
                                                        variant="contained"
                                                        color="success"
                                                        style={{ marginRight: '10px' }}
                                                        startIcon={<BiSolidSave />}
                                                        onClick={handleSave}
                                                        disabled={saving}
                                                    >
                                                        {saving ? 'Saving...' : 'Save'}
                                                    </Button>
                                                )}
                                                {editMode && (
                                                    <Button
                                                        size="small"
                                                        variant="contained"
                                                        color="success"
                                                        style={{ marginRight: '10px' }}
                                                        startIcon={<BiSolidSave />}
                                                        onClick={handleUpdate}
                                                        disabled={saving}
                                                    >
                                                        {saving ? 'Updating...' : 'Update'}
                                                    </Button>
                                                )}
                                                <Button
                                                    onClick={handleCloseCreateModal}
                                                    size="small"
                                                    variant="contained"
                                                    color="error"
                                                    startIcon={<FaRegWindowClose />}
                                                >
                                                    Close
                                                </Button>
                                            </div>
                                        </div>
                                    </Typography>
                                </Box>
                            </Modal>
                        </div>
                    </div>

                    <Divider style={{ border: '1px solid dimgray' }} />

                    <div className="row" style={{ marginTop: '10px', width: '100%' }}>
                        <div className="col-sm-3">
                            <FormControl size="small" className="W-100">
                                <InputLabel id="lbl-fmain">Main Menu</InputLabel>
                                <Select
                                    labelId="lbl-fmain"
                                    value={filterMainMenu}
                                    label="Main Menu"
                                    onChange={(event) => {
                                        setFilterMainMenu(event.target.value);
                                        setFilterSubMenu('');
                                    }}
                                >
                                    <MenuItem value=""><em>ALL</em></MenuItem>
                                    {mainMenuOptions.map((menu) => (
                                        <MenuItem key={menu.id} value={menu.id}>{menu.menuname}</MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                        </div>
                        <div className="col-sm-3">
                            <FormControl size="small" className="W-100">
                                <InputLabel id="lbl-fsub">Sub Menu</InputLabel>
                                <Select
                                    labelId="lbl-fsub"
                                    value={filterSubMenu}
                                    label="Sub Menu"
                                    onChange={(event) => setFilterSubMenu(event.target.value)}
                                >
                                    <MenuItem value=""><em>ALL</em></MenuItem>
                                    {filteredSubMenuOptions.map((menu) => (
                                        <MenuItem key={menu.id} value={menu.id}>{menu.menuname}</MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                        </div>
                        <div className="col-sm-3">
                            <FormControl size="small" className="W-100">
                                <InputLabel id="lbl-fmod">Module Type</InputLabel>
                                <Select
                                    labelId="lbl-fmod"
                                    value={filterModuleType}
                                    label="Module Type"
                                    onChange={(event) => setFilterModuleType(event.target.value)}
                                >
                                    <MenuItem value=""><em>ALL</em></MenuItem>
                                    <MenuItem value={1}>Module</MenuItem>
                                    <MenuItem value={2}>Report</MenuItem>
                                </Select>
                            </FormControl>
                        </div>
                        <div className="col-sm-3">
                            <FormControl className="W-100">
                                <TextField
                                    label="Search"
                                    variant="outlined"
                                    size="small"
                                    value={searchText}
                                    onChange={(event) => setSearchText(event.target.value)}
                                />
                            </FormControl>
                        </div>
                    </div>

                    <div className="table-responsive" style={{ marginTop: '10px', width: '100%' }}>
                        <DataGrid
                            rows={filteredMenus}
                            columns={columns}
                            loading={loading}
                            getRowId={(row) => row.id}
                            rowHeight={48}
                            pageSizeOptions={[10, 25, 50]}
                            initialState={{
                                pagination: { paginationModel: { pageSize: 10 } },
                                columns: { columnVisibilityModel: { parentid: false, mainmenuid: false, submenuid: false, id: false } },
                            }}
                            disableRowSelectionOnClick
                            disableColumnSorting
                            disableColumnFilter
                            disableColumnMenu
                            slots={{ toolbar: null }}
                            sx={{
                                border: '1px solid #ddd',
                                '& .MuiDataGrid-columnHeaders': { backgroundColor: 'dimgray', fontWeight: 700 },
                                '& .MuiDataGrid-row:nth-of-type(odd)': { backgroundColor: '#ffffff' },
                                '& .MuiDataGrid-row:nth-of-type(even)': { backgroundColor: '#f0f7ff' },
                                '& .MuiDataGrid-row:hover': { backgroundColor: '#fef9f0' },
                            }}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default MenuManagement;
