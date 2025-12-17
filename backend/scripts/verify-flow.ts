import axios from 'axios';
import * as fs from 'fs';
import * as path from 'path';

const API_URL = 'http://localhost:3001/api/v1';
const LOG_FILE = path.join(__dirname, 'verification.log');

function log(message: string) {
    console.log(message);
    try {
        fs.appendFileSync(LOG_FILE, message + '\n');
    } catch (e) {
        // ignore log errors
    }
}

async function runVerification() {
    try {
        fs.writeFileSync(LOG_FILE, 'Starting Verification...\n');
    } catch (e) {
        // ignore
    }

    log('Starting Full Verification Flow...');

    try {
        // 1. Register User 1 (Admin)
        const email1 = `admin_${Date.now()}@test.com`;
        const pass = 'Password123!';
        log(`\n1. Registering Admin: ${email1}`);
        await axios.post(`${API_URL}/auth/register`, {
            email: email1,
            password: pass,
            firstName: 'Admin',
            lastName: 'User',
            phoneNumber: `080${Date.now().toString().slice(-8)}`
        });

        // Login Admin
        const loginRes1 = await axios.post(`${API_URL}/auth/login`, { email: email1, password: pass });
        const token1 = loginRes1.data.accessToken;
        const userId1 = loginRes1.data.user.id;
        log('   Admin Logged In');

        // 2. Register User 2 (Member)
        const email2 = `member_${Date.now()}@test.com`;
        log(`\n2. Registering Member: ${email2}`);
        await axios.post(`${API_URL}/auth/register`, {
            email: email2,
            password: pass,
            firstName: 'Member',
            lastName: 'User',
            phoneNumber: `090${Date.now().toString().slice(-8)}`
        });

        // Login Member
        const loginRes2 = await axios.post(`${API_URL}/auth/login`, { email: email2, password: pass });
        const token2 = loginRes2.data.accessToken;
        const userId2 = loginRes2.data.user.id;
        log('   Member Logged In');

        // 3. Fund Member Wallet
        log('\n3. Funding Member Wallet');
        const walletsRes = await axios.get(`${API_URL}/wallets`, { headers: { Authorization: `Bearer ${token2}` } });
        const ngnWallet = walletsRes.data.wallets.find((w: any) => w.currency === 'NGN');

        await axios.post(`${API_URL}/payments/deposit`, {
            walletId: ngnWallet.id,
            amount: 100000,
            currency: 'NGN'
        }, { headers: { Authorization: `Bearer ${token2}` } });
        log('   Deposited 100,000 NGN');

        // 4. Create Group (Admin)
        log('\n4. Creating Group');
        const groupRes = await axios.post(`${API_URL}/groups`, {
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

        // 5. Add Member to Group
        log('\n5. Adding Member to Group');
        await axios.post(`${API_URL}/groups/${groupId}/members`, {
            userId: userId2
        }, { headers: { Authorization: `Bearer ${token1}` } });
        log('   Member Added');

        // 6. Start Cycle (Admin)
        log('\n6. Starting Contribution Cycle');
        await axios.post(`${API_URL}/groups/${groupId}/start-cycle`, {
            amount: 50000,
            frequency: 'monthly',
            startDate: new Date().toISOString().split('T')[0],
            currency: 'NGN'
        }, { headers: { Authorization: `Bearer ${token1}` } });
        log('   Cycle Started');

        // 7. Get Member Contribution ID
        log('\n7. Fetching Member Contribution');
        const contribRes = await axios.get(`${API_URL}/contributions?groupId=${groupId}`, {
            headers: { Authorization: `Bearer ${token2}` }
        });
        const contribution = contribRes.data.contributions[0];
        log(`   Contribution Found: ${contribution.id}`);

        // 8. Pay Contribution (Member)
        log('\n8. Paying Contribution');
        await axios.post(`${API_URL}/contributions/${contribution.id}/pay`, {
            walletId: ngnWallet.id,
            amount: 50000
        }, { headers: { Authorization: `Bearer ${token2}` } });
        log('   Payment Successful (50,000 NGN deducted)');

        // 9. Process Payout (Admin pays Member)
        log('\n9. Processing Payout to Member');
        await axios.post(`${API_URL}/contributions/payout`, {
            groupId: groupId,
            recipientId: userId2,
            amount: 50000,
            description: 'Cycle 1 Payout'
        }, { headers: { Authorization: `Bearer ${token1}` } });
        log('   Payout Successful');

        // 10. Verify Member Wallet Balance
        log('\n10. Verifying Final Balance');
        const finalWalletsRes = await axios.get(`${API_URL}/wallets`, { headers: { Authorization: `Bearer ${token2}` } });
        const finalWallet = finalWalletsRes.data.wallets.find((w: any) => w.currency === 'NGN');
        log(`   Final Balance: ${finalWallet.balance} (Expected: 100,000 - 50,000 + 50,000 = 100,000)`);

        if (Number(finalWallet.balance) === 100000) {
            log('\n✅ VERIFICATION PASSED');
        } else {
            log(`\n❌ VERIFICATION FAILED: Balance mismatch. Found ${finalWallet.balance} `);
        }

    } catch (error: any) {
        log('\n❌ VERIFICATION FAILED: ' + (error.message || 'Unknown Error'));
        if (error.response) {
            log('Response Data: ' + JSON.stringify(error.response.data));
            log('Response Status: ' + error.response.status);
        } else if (error.request) {
            log('No Response Received (Connection issue?)');
        }
        if (error.stack) {
            log('Stack: ' + error.stack);
        }
        log('Full Error: ' + JSON.stringify(error));
    }
}

runVerification();
