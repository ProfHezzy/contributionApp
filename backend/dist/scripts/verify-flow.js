"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const axios_1 = __importDefault(require("axios"));
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const API_URL = 'http://localhost:3001/api/v1';
const LOG_FILE = path.join(__dirname, 'verification.log');
function log(message) {
    console.log(message);
    try {
        fs.appendFileSync(LOG_FILE, message + '\n');
    }
    catch (e) {
    }
}
async function runVerification() {
    try {
        fs.writeFileSync(LOG_FILE, 'Starting Verification...\n');
    }
    catch (e) {
    }
    log('Starting Full Verification Flow...');
    try {
        const email1 = `admin_${Date.now()}@test.com`;
        const pass = 'Password123!';
        log(`\n1. Registering Admin: ${email1}`);
        await axios_1.default.post(`${API_URL}/auth/register`, {
            email: email1,
            password: pass,
            firstName: 'Admin',
            lastName: 'User',
            phoneNumber: `080${Date.now().toString().slice(-8)}`
        });
        const loginRes1 = await axios_1.default.post(`${API_URL}/auth/login`, { email: email1, password: pass });
        const token1 = loginRes1.data.accessToken;
        const userId1 = loginRes1.data.user.id;
        log('   Admin Logged In');
        const email2 = `member_${Date.now()}@test.com`;
        log(`\n2. Registering Member: ${email2}`);
        await axios_1.default.post(`${API_URL}/auth/register`, {
            email: email2,
            password: pass,
            firstName: 'Member',
            lastName: 'User',
            phoneNumber: `090${Date.now().toString().slice(-8)}`
        });
        const loginRes2 = await axios_1.default.post(`${API_URL}/auth/login`, { email: email2, password: pass });
        const token2 = loginRes2.data.accessToken;
        const userId2 = loginRes2.data.user.id;
        log('   Member Logged In');
        log('\n3. Funding Member Wallet');
        const walletsRes = await axios_1.default.get(`${API_URL}/wallets`, { headers: { Authorization: `Bearer ${token2}` } });
        const ngnWallet = walletsRes.data.wallets.find((w) => w.currency === 'NGN');
        await axios_1.default.post(`${API_URL}/payments/deposit`, {
            walletId: ngnWallet.id,
            amount: 100000,
            currency: 'NGN'
        }, { headers: { Authorization: `Bearer ${token2}` } });
        log('   Deposited 100,000 NGN');
        log('\n4. Creating Group');
        const groupRes = await axios_1.default.post(`${API_URL}/groups`, {
            name: 'Verification Group',
            description: 'Testing Flow',
            type: 'savings',
            visibility: 'public',
            currency: 'NGN',
            maxMembers: 10,
            amount: 50000,
            frequency: 'monthly'
        }, { headers: { Authorization: `Bearer ${token1}` } });
        const groupId = groupRes.data.group.id;
        log(`   Group Created: ${groupId}`);
        log('\n5. Adding Member to Group');
        await axios_1.default.post(`${API_URL}/groups/${groupId}/members`, {
            userId: userId2
        }, { headers: { Authorization: `Bearer ${token1}` } });
        log('   Member Added');
        log('\n6. Starting Contribution Cycle');
        await axios_1.default.post(`${API_URL}/groups/${groupId}/start-cycle`, {
            amount: 50000,
            frequency: 'monthly',
            startDate: new Date().toISOString().split('T')[0],
            currency: 'NGN'
        }, { headers: { Authorization: `Bearer ${token1}` } });
        log('   Cycle Started');
        log('\n7. Fetching Member Contribution');
        const contribRes = await axios_1.default.get(`${API_URL}/contributions?groupId=${groupId}`, {
            headers: { Authorization: `Bearer ${token2}` }
        });
        const contribution = contribRes.data.contributions[0];
        log(`   Contribution Found: ${contribution.id}`);
        log('\n8. Paying Contribution');
        await axios_1.default.post(`${API_URL}/contributions/${contribution.id}/pay`, {
            walletId: ngnWallet.id,
            amount: 50000
        }, { headers: { Authorization: `Bearer ${token2}` } });
        log('   Payment Successful (50,000 NGN deducted)');
        log('\n9. Processing Payout to Member');
        await axios_1.default.post(`${API_URL}/contributions/payout`, {
            groupId: groupId,
            recipientId: userId2,
            amount: 50000,
            description: 'Cycle 1 Payout'
        }, { headers: { Authorization: `Bearer ${token1}` } });
        log('   Payout Successful');
        log('\n10. Verifying Final Balance');
        const finalWalletsRes = await axios_1.default.get(`${API_URL}/wallets`, { headers: { Authorization: `Bearer ${token2}` } });
        const finalWallet = finalWalletsRes.data.wallets.find((w) => w.currency === 'NGN');
        log(`   Final Balance: ${finalWallet.balance} (Expected: 100,000 - 50,000 + 50,000 = 100,000)`);
        if (Number(finalWallet.balance) === 100000) {
            log('\n✅ VERIFICATION PASSED');
        }
        else {
            log(`\n❌ VERIFICATION FAILED: Balance mismatch. Found ${finalWallet.balance} `);
        }
    }
    catch (error) {
        log('\n❌ VERIFICATION FAILED: ' + (error.message || 'Unknown Error'));
        if (error.response) {
            log('Response Data: ' + JSON.stringify(error.response.data));
            log('Response Status: ' + error.response.status);
        }
        else if (error.request) {
            log('No Response Received (Connection issue?)');
        }
        if (error.stack) {
            log('Stack: ' + error.stack);
        }
        log('Full Error: ' + JSON.stringify(error));
    }
}
runVerification();
//# sourceMappingURL=verify-flow.js.map