import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
    Wallet,
    Plus,
    ArrowUpRight,
    ArrowDownLeft,
    Clock,
    CheckCircle,
    XCircle,
    Filter,
    Download,
    CreditCard,
    TrendingUp,
    Calendar,
    Search,
    RefreshCw,
    DollarSign,
    User
} from 'lucide-react';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import Navbar from './Navbar';
import Footer from './Footer';
import PatientSidebar from './SideBar';
import { userAxios } from '../../axios/UserAxios';
import DocnetLoading from '../Constants/Loading';

const WalletPage = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { user } = useSelector(state => state.auth);

    const [activeTab, setActiveTab] = useState('My Wallet');
    const [walletBalance, setWalletBalance] = useState(0);
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filterType, setFilterType] = useState('all');
    const [searchTerm, setSearchTerm] = useState('');
    const [showAddMoneyModal, setShowAddMoneyModal] = useState(false);
    const [addAmount, setAddAmount] = useState('');
    const [addingMoney, setAddingMoney] = useState(false);

    useEffect(() => {
        if (user && user.role === 'patient') {
            fetchWalletData();
        }
    }, [user]);

    const fetchWalletData = async () => {
        try {
            setLoading(true);
            
            // Fetch wallet balance
            const walletResponse = await userAxios.get('/patient-wallet/');
            setWalletBalance(parseFloat(walletResponse.data.balance) || 0);

            // Fetch transaction history
            const transactionsResponse = await userAxios.get('/patient-wallet-transactions/');
            
            // Transform transaction data
            const transformedTransactions = transactionsResponse.data.map(transaction => ({
                id: transaction.id,
                type: transaction.type, // 'credit' or 'debit'
                amount: parseFloat(transaction.amount),
                description: transaction.description || getDefaultDescription(transaction.type),
                date: new Date(transaction.created_at).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                }),
                time: new Date(transaction.created_at).toLocaleTimeString('en-US', {
                    hour: 'numeric',
                    minute: '2-digit',
                    hour12: true
                }),
                status: 'completed',
                reference: `TXN${String(transaction.id).padStart(6, '0')}`,
                new_balance: parseFloat(transaction.new_balance)
            }));

            setTransactions(transformedTransactions);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching wallet data:', error);
            toast.error(error.response?.data?.error || 'Failed to load wallet data');
            setLoading(false);
        }
    };

    const getDefaultDescription = (type) => {
        if (type === 'credit') {
            return 'Wallet Recharge';
        } else {
            return 'Payment';
        }
    };

    const handleAddMoney = async () => {
        const amount = parseFloat(addAmount);
        
        if (!addAmount || amount <= 0) {
            toast.error('Please enter a valid amount');
            return;
        }

        if (amount < 100) {
            toast.error('Minimum recharge amount is ₹100');
            return;
        }

        if (amount > 50000) {
            toast.error('Maximum recharge amount is ₹50,000');
            return;
        }

        try {
            setAddingMoney(true);
            
            // Call API to add money to wallet
            const response = await userAxios.post('/patient-wallet/add-money/', {
                amount: amount
            });

            if (response.data.success) {
                toast.success(`₹${amount.toFixed(2)} added successfully to your wallet!`);
                setShowAddMoneyModal(false);
                setAddAmount('');
                
                // Refresh wallet data
                await fetchWalletData();
            } else {
                throw new Error(response.data.message || 'Failed to add money');
            }
        } catch (error) {
            console.error('Error adding money:', error);
            toast.error(error.response?.data?.error || 'Failed to add money. Please try again.');
        } finally {
            setAddingMoney(false);
        }
    };

    const getTransactionIcon = (type) => {
        return type === 'credit' ? ArrowDownLeft : ArrowUpRight;
    };

    const getTransactionColor = (type) => {
        return type === 'credit' ? 'text-green-600' : 'text-red-600';
    };

    const getTransactionBgColor = (type) => {
        return type === 'credit' ? 'bg-green-50' : 'bg-red-50';
    };

    const filteredTransactions = transactions.filter(transaction => {
        const matchesType = filterType === 'all' || transaction.type === filterType;
        const matchesSearch =
            transaction.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
            transaction.reference.toLowerCase().includes(searchTerm.toLowerCase());
        return matchesType && matchesSearch;
    });

    // Calculate stats
    const totalCredits = transactions
        .filter(t => t.type === 'credit')
        .reduce((sum, t) => sum + t.amount, 0);
    
    const totalDebits = transactions
        .filter(t => t.type === 'debit')
        .reduce((sum, t) => sum + t.amount, 0);

    const getProfileImageUrl = () => {
        if (user?.profile_image) return user.profile_image;
        return `https://ui-avatars.com/api/?name=${user?.username?.charAt(0) || 'U'}&background=random&color=fff&size=128`;
    };

    if (!user) {
        return (
            <div className="min-h-screen flex justify-center items-center bg-gradient-to-br from-blue-50 to-purple-50">
                <div className="bg-white p-8 rounded-2xl shadow-xl text-center max-w-md">
                    <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-4">
                        <User className="text-white" size={32} />
                    </div>
                    <h2 className="text-xl font-bold text-gray-800 mb-2">Access Required</h2>
                    <p className="text-gray-600 mb-6">Please log in to view your wallet</p>
                    <button
                        onClick={() => navigate('/login')}
                        className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-8 py-3 rounded-full font-medium hover:shadow-lg transition-all duration-200 transform hover:scale-105"
                    >
                        Go to Login
                    </button>
                </div>
            </div>
        );
    }

    if (user.role !== 'patient') {
        return (
            <div className="min-h-screen flex justify-center items-center bg-gradient-to-br from-blue-50 to-purple-50">
                <div className="bg-white p-8 rounded-2xl shadow-xl text-center max-w-md">
                    <div className="w-16 h-16 bg-gradient-to-br from-red-600 to-orange-600 rounded-full flex items-center justify-center mx-auto mb-4">
                        <XCircle className="text-white" size={32} />
                    </div>
                    <h2 className="text-xl font-bold text-gray-800 mb-2">Access Denied</h2>
                    <p className="text-gray-600 mb-6">This page is only accessible to patients</p>
                    <button
                        onClick={() => navigate('/')}
                        className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-8 py-3 rounded-full font-medium hover:shadow-lg transition-all duration-200 transform hover:scale-105"
                    >
                        Go to Home
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50">
            <ToastContainer
                position="top-right"
                autoClose={5000}
                hideProgressBar={false}
                newestOnTop={false}
                closeOnClick
                rtl={false}
                pauseOnFocusLoss
                draggable
                pauseOnHover
                className="z-50"
            />

            <Navbar />

            {/* Hero Section */}
            <div className="pt-24 pb-8 px-4">
                <div className="max-w-6xl mx-auto">
                    <div className="bg-white/80 backdrop-blur-md rounded-3xl shadow-xl p-8 border border-white/20">
                        <div className="flex flex-col lg:flex-row items-center justify-between">
                            <div className="flex flex-col sm:flex-row items-center mb-6 lg:mb-0">
                                <div className="relative mb-4 sm:mb-0 sm:mr-6">
                                    {user?.profile_image ? (
                                        <img
                                            src={getProfileImageUrl()}
                                            alt={user.username}
                                            className="w-24 h-24 rounded-full object-cover border-4 border-white shadow-lg"
                                        />
                                    ) : (
                                        <div className="w-24 h-24 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center border-4 border-white shadow-lg">
                                            <span className="text-2xl font-bold text-white">
                                                {user?.username?.charAt(0).toUpperCase() || 'U'}
                                            </span>
                                        </div>
                                    )}
                                    <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-green-500 rounded-full border-2 border-white flex items-center justify-center">
                                        <div className="w-3 h-3 bg-white rounded-full"></div>
                                    </div>
                                </div>
                                <div className="text-center sm:text-left">
                                    <h1 className="text-2xl font-bold text-gray-800 mb-1">{user.username}</h1>
                                    <p className="text-gray-600 mb-2">{user.email}</p>
                                    <div className="flex items-center justify-center sm:justify-start">
                                        <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium capitalize">
                                            {user.role}
                                        </span>
                                    </div>
                                </div>
                            </div>
                            <div className="flex items-center space-x-3">
                                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center">
                                    <Wallet className="text-white" size={20} />
                                </div>
                                <h2 className="text-xl font-bold text-gray-800">My Wallet</h2>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="px-4 pb-8">
                <div className="max-w-6xl mx-auto">
                    <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">

                        <PatientSidebar activeTab={activeTab} setActiveTab={setActiveTab} />

                        {/* Wallet Content */}
                        <div className="lg:col-span-3">
                            {/* Wallet Balance Card */}
                            <div className="bg-gradient-to-br from-blue-600 to-purple-600 rounded-3xl shadow-xl p-8 mb-8 text-white">
                                <div className="flex flex-col md:flex-row items-start md:items-center justify-between">
                                    <div className="mb-6 md:mb-0">
                                        <p className="text-blue-100 text-sm mb-2">Available Balance</p>
                                        <h2 className="text-4xl font-bold mb-4">₹{walletBalance.toFixed(2)}</h2>
                                        <div className="flex items-center space-x-2 text-blue-100">
                                            <TrendingUp size={16} />
                                            <span className="text-sm">Updated just now</span>
                                        </div>
                                    </div>
                                    <div className="flex flex-col space-y-3">
                                       
                                        <button
                                            onClick={fetchWalletData}
                                            className="flex items-center space-x-2 bg-white/20 backdrop-blur-md border border-white/30 px-6 py-3 rounded-full font-medium hover:bg-white/30 transition-all duration-200"
                                        >
                                            <RefreshCw size={20} />
                                            <span>Refresh</span>
                                        </button>
                                    </div>
                                </div>
                            </div>

                            {/* Quick Stats */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                                <div className="bg-white/80 backdrop-blur-md rounded-2xl shadow-lg p-6 border border-white/20">
                                    <div className="flex items-center space-x-4">
                                        <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                                            <ArrowDownLeft className="text-green-600" size={24} />
                                        </div>
                                        <div>
                                            <p className="text-gray-600 text-sm">Total Credits</p>
                                            <p className="text-xl font-bold text-gray-800">
                                                ₹{totalCredits.toFixed(2)}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div className="bg-white/80 backdrop-blur-md rounded-2xl shadow-lg p-6 border border-white/20">
                                    <div className="flex items-center space-x-4">
                                        <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center">
                                            <ArrowUpRight className="text-red-600" size={24} />
                                        </div>
                                        <div>
                                            <p className="text-gray-600 text-sm">Total Debits</p>
                                            <p className="text-xl font-bold text-gray-800">
                                                ₹{totalDebits.toFixed(2)}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div className="bg-white/80 backdrop-blur-md rounded-2xl shadow-lg p-6 border border-white/20">
                                    <div className="flex items-center space-x-4">
                                        <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                                            <Clock className="text-blue-600" size={24} />
                                        </div>
                                        <div>
                                            <p className="text-gray-600 text-sm">Transactions</p>
                                            <p className="text-xl font-bold text-gray-800">{transactions.length}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Transaction History */}
                            <div className="bg-white/80 backdrop-blur-md rounded-2xl shadow-lg border border-white/20 overflow-hidden">
                                {/* Header */}
                                <div className="p-6 border-b border-gray-200">
                                    <div className="flex items-center space-x-3 mb-6">
                                        <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center">
                                            <Clock className="text-white" size={20} />
                                        </div>
                                        <h3 className="text-xl font-bold text-gray-800">Transaction History</h3>
                                    </div>

                                    {/* Search and Filter */}
                                    <div className="flex flex-col sm:flex-row gap-4">
                                        <div className="relative flex-1">
                                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                                            <input
                                                type="text"
                                                placeholder="Search transactions..."
                                                className="w-full pl-10 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
                                                value={searchTerm}
                                                onChange={(e) => setSearchTerm(e.target.value)}
                                            />
                                        </div>
                                        <div className="relative">
                                            <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                                            <select
                                                className="pl-10 pr-8 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white transition-all duration-200"
                                                value={filterType}
                                                onChange={(e) => setFilterType(e.target.value)}
                                            >
                                                <option value="all">All Transactions</option>
                                                <option value="credit">Credits</option>
                                                <option value="debit">Debits</option>
                                            </select>
                                        </div>
                                    </div>
                                </div>

                                {/* Transaction List */}
                                <div className="p-6">
                                    {loading ? (
                                        <DocnetLoading />
                                    ) : filteredTransactions.length === 0 ? (
                                        <div className="text-center py-12">
                                            <Wallet className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                                            <h3 className="text-lg font-medium text-gray-900 mb-2">No transactions found</h3>
                                            <p className="text-gray-500">
                                                {searchTerm || filterType !== 'all'
                                                    ? "Try adjusting your search or filter criteria."
                                                    : "Your transaction history will appear here."}
                                            </p>
                                        </div>
                                    ) : (
                                        <div className="space-y-3">
                                            {filteredTransactions.map((transaction) => {
                                                const Icon = getTransactionIcon(transaction.type);
                                                return (
                                                    <div
                                                        key={transaction.id}
                                                        className="border-2 border-gray-100 rounded-xl p-4 hover:shadow-lg hover:border-blue-200 transition-all duration-200"
                                                    >
                                                        <div className="flex items-center justify-between">
                                                            <div className="flex items-center space-x-4 flex-1">
                                                                <div className={`w-12 h-12 rounded-full flex items-center justify-center ${getTransactionBgColor(transaction.type)}`}>
                                                                    <Icon className={getTransactionColor(transaction.type)} size={20} />
                                                                </div>
                                                                <div className="flex-1">
                                                                    <p className="font-semibold text-gray-900">{transaction.description}</p>
                                                                    <div className="flex items-center space-x-4 mt-1">
                                                                        <div className="flex items-center space-x-1 text-sm text-gray-500">
                                                                            <Calendar size={14} />
                                                                            <span>{transaction.date}</span>
                                                                        </div>
                                                                        <div className="flex items-center space-x-1 text-sm text-gray-500">
                                                                            <Clock size={14} />
                                                                            <span>{transaction.time}</span>
                                                                        </div>
                                                                    </div>
                                                                    <p className="text-xs text-gray-400 mt-1">Ref: {transaction.reference}</p>
                                                                </div>
                                                            </div>
                                                            <div className="text-right ml-4">
                                                                <p className={`text-xl font-bold ${getTransactionColor(transaction.type)}`}>
                                                                    {transaction.type === 'credit' ? '+' : '-'}₹{transaction.amount.toFixed(2)}
                                                                </p>
                                                                <div className="flex items-center justify-end space-x-1 mt-1">
                                                                    <CheckCircle size={14} className="text-green-500" />
                                                                    <span className="text-xs text-green-600 font-medium capitalize">{transaction.status}</span>
                                                                </div>
                                                                {transaction.new_balance !== undefined && (
                                                                    <p className="text-xs text-gray-500 mt-1">
                                                                        Balance: ₹{transaction.new_balance.toFixed(2)}
                                                                    </p>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Add Money Modal */}
            {showAddMoneyModal && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-8 transform transition-all">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-2xl font-bold text-gray-800">Add Money</h3>
                            <button
                                onClick={() => {
                                    setShowAddMoneyModal(false);
                                    setAddAmount('');
                                }}
                                className="text-gray-400 hover:text-gray-600 transition-colors"
                                disabled={addingMoney}
                            >
                                <XCircle size={24} />
                            </button>
                        </div>

                        <div className="mb-6">
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Enter Amount (₹100 - ₹50,000)
                            </label>
                            <div className="relative">
                                <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-600 text-lg font-semibold">
                                    ₹
                                </span>
                                <input
                                    type="number"
                                    placeholder="0.00"
                                    className="w-full pl-10 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-lg font-semibold"
                                    value={addAmount}
                                    onChange={(e) => setAddAmount(e.target.value)}
                                    min="100"
                                    max="50000"
                                    disabled={addingMoney}
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-3 gap-3 mb-6">
                            {[500, 1000, 2000].map((amount) => (
                                <button
                                    key={amount}
                                    onClick={() => setAddAmount(amount.toString())}
                                    className="py-2 px-4 border-2 border-gray-200 rounded-xl hover:border-blue-500 hover:bg-blue-50 transition-all duration-200 font-medium text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
                                    disabled={addingMoney}
                                >
                                    ₹{amount}
                                </button>
                            ))}
                        </div>

                        <button
                            onClick={handleAddMoney}
                            disabled={addingMoney}
                            className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 rounded-full font-medium hover:shadow-lg transition-all duration-200 transform hover:scale-105 disabled:opacity-70 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center space-x-2"
                        >
                            {addingMoney ? (
                                <>
                                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                    <span>Processing...</span>
                                </>
                            ) : (
                                <>
                                    <Plus size={20} />
                                    <span>Add Money</span>
                                </>
                            )}
                        </button>
                        
                        <p className="text-xs text-gray-500 text-center mt-4">
                            Minimum: ₹100 | Maximum: ₹50,000
                        </p>
                    </div>
                </div>
            )}

            <Footer />
        </div>
    );
};

export default WalletPage;