import React, { useState } from 'react';
import { useWallet } from '../../context/WalletContext';
import { formatAddress } from '../../utils/format';
import Header from "../../components/header";
import Footer from "../../components/footer";
import './index.css';

const Wallet = () => {
    const { account, balance, connectWallet, sendTransaction, isConnecting, error, hasProvider } = useWallet();
    const [recipient, setRecipient] = useState('');
    const [amount, setAmount] = useState('');
    const [txHash, setTxHash] = useState(null);
    const [sendError, setSendError] = useState(null);
    const [isSending, setIsSending] = useState(false);

    const handleConnect = () => {
        connectWallet();
    };

    const handleSend = async (e) => {
        e.preventDefault();
        setSendError(null);
        setTxHash(null);
        setIsSending(true);

        try {
            const hash = await sendTransaction(recipient, amount);
            setTxHash(hash);
            setRecipient('');
            setAmount('');
        } catch (err) {
            setSendError(err.message || "Transaction failed");
        } finally {
            setIsSending(false);
        }
    };

    return (
        <div>
            <div className="header_section">
                <Header />
            </div>
            <div className="wallet-section layout_padding">
                <div className="container">
                    <div className="wallet-container">
                        <div className="wallet-card">
                            <h2 className="wallet-title">My Wallet</h2>

                            {error && <div className="alert alert-danger">{error}</div>}

                            {!account ? (
                                <div className="connect-section">
                                    <p className="wallet-description">Connect your Ethereum wallet to manage your assets.</p>
                                    {!hasProvider ? (
                                        <div className="readmore_btn">
                                            <a
                                                href="https://metamask.io/download/"
                                                target="_blank"
                                                rel="noopener noreferrer"
                                            >
                                                Install MetaMask
                                            </a>
                                        </div>
                                    ) : (
                                        <div className="readmore_btn">
                                            <button
                                                className="btn-custom-theme"
                                                onClick={handleConnect}
                                                disabled={isConnecting}
                                            >
                                                {isConnecting ? 'Connecting...' : 'Connect Wallet'}
                                            </button>
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <div className="account-section">
                                    <div className="balance-card">
                                        <span className="label">Balance</span>
                                        <h3 className="balance-amount">{balance ? parseFloat(balance).toFixed(4) : '0.0000'} ETH</h3>
                                        <p className="address-display" title={account}>
                                            {formatAddress(account)}
                                        </p>
                                    </div>

                                    <div className="send-section">
                                        <h4>Send ETH</h4>
                                        <form onSubmit={handleSend}>
                                            <div className="form-group">
                                                <label>Recipient Address</label>
                                                <input
                                                    type="text"
                                                    className="form-control"
                                                    placeholder="0x..."
                                                    value={recipient}
                                                    onChange={(e) => setRecipient(e.target.value)}
                                                    required
                                                />
                                            </div>
                                            <div className="form-group">
                                                <label>Amount (ETH)</label>
                                                <input
                                                    type="number"
                                                    step="0.0001"
                                                    className="form-control"
                                                    placeholder="0.0"
                                                    value={amount}
                                                    onChange={(e) => setAmount(e.target.value)}
                                                    required
                                                />
                                            </div>

                                            {sendError && <div className="alert alert-danger mt-2">{sendError}</div>}
                                            {txHash && (
                                                <div className="alert alert-success mt-2">
                                                    Transaction Sent! <br />
                                                    <small className="text-break">Hash: {txHash}</small>
                                                </div>
                                            )}

                                            <div className="readmore_btn">
                                                <button
                                                    type="submit"
                                                    className="btn-custom-theme"
                                                    disabled={isSending || !recipient || !amount}
                                                >
                                                    {isSending ? 'Sending...' : 'Send Transaction'}
                                                </button>
                                            </div>
                                        </form>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
            <Footer />
        </div>
    );
};

export default Wallet;
