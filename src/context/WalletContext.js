import React, { createContext, useState, useEffect, useContext } from 'react';
import Web3 from 'web3';

const WalletContext = createContext();

export const useWallet = () => useContext(WalletContext);

export const WalletProvider = ({ children }) => {
  const [account, setAccount] = useState(null);
  const [balance, setBalance] = useState(null);
  const [web3, setWeb3] = useState(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState(null);
  const [chainId, setChainId] = useState(null);

  const [hasProvider, setHasProvider] = useState(false);

  useEffect(() => {
    if (window.ethereum) {
      setHasProvider(true);
      const web3Instance = new Web3(window.ethereum);
      setWeb3(web3Instance);

      // Listen for account changes
      window.ethereum.on('accountsChanged', (accounts) => {
        if (accounts.length > 0) {
          setAccount(accounts[0]);
          updateBalance(web3Instance, accounts[0]);
        } else {
          setAccount(null);
          setBalance(null);
        }
      });

      // Listen for chain changes
      window.ethereum.on('chainChanged', () => {
        window.location.reload();
      });
    } else {
      setHasProvider(false);
    }
  }, []);

  const updateBalance = async (web3Instance, address) => {
    try {
      const balanceWei = await web3Instance.eth.getBalance(address);
      const balanceEth = web3Instance.utils.fromWei(balanceWei, 'ether');
      setBalance(balanceEth);
    } catch (err) {
      console.error("Failed to fetch balance", err);
    }
  };

  const connectWallet = async () => {
    if (!window.ethereum) {
      setError("Please install MetaMask!");
      return;
    }

    setIsConnecting(true);
    setError(null);

    try {
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
      const account = accounts[0];
      setAccount(account);

      const web3Instance = web3 || new Web3(window.ethereum);
      if (!web3) setWeb3(web3Instance);

      await updateBalance(web3Instance, account);

      const chainId = await web3Instance.eth.getChainId();
      setChainId(chainId);

    } catch (err) {
      setError(err.message || "Failed to connect wallet");
    } finally {
      setIsConnecting(false);
    }
  };

  const sendTransaction = async (to, amount) => {
    if (!web3 || !account) {
      throw new Error("Wallet not connected");
    }

    try {
      const amountWei = web3.utils.toWei(amount, 'ether');
      const txHash = await window.ethereum.request({
        method: 'eth_sendTransaction',
        params: [
          {
            from: account,
            to: to,
            value: web3.utils.toHex(amountWei),
          },
        ],
      });
      return txHash;
    } catch (err) {
      throw err;
    }
  };

  return (
    <WalletContext.Provider
      value={{
        account,
        balance,
        connectWallet,
        sendTransaction,
        isConnecting,
        error,
        chainId,
        hasProvider
      }}
    >
      {children}
    </WalletContext.Provider>
  );
};
