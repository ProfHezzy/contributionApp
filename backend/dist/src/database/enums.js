"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ContributionStatus = exports.ContributionFrequency = exports.UserRole = void 0;
var UserRole;
(function (UserRole) {
    UserRole["USER"] = "user";
    UserRole["ADMIN"] = "admin";
    UserRole["SUPER_ADMIN"] = "super_admin";
    UserRole["GROUP_ADMIN"] = "group_admin";
    UserRole["MODERATOR"] = "moderator";
})(UserRole || (exports.UserRole = UserRole = {}));
var ContributionFrequency;
(function (ContributionFrequency) {
    ContributionFrequency["DAILY"] = "daily";
    ContributionFrequency["WEEKLY"] = "weekly";
    ContributionFrequency["BIWEEKLY"] = "biweekly";
    ContributionFrequency["MONTHLY"] = "monthly";
    ContributionFrequency["CUSTOM"] = "custom";
})(ContributionFrequency || (exports.ContributionFrequency = ContributionFrequency = {}));
var ContributionStatus;
(function (ContributionStatus) {
    ContributionStatus["ACTIVE"] = "active";
    ContributionStatus["PAUSED"] = "paused";
    ContributionStatus["COMPLETED"] = "completed";
    ContributionStatus["CANCELLED"] = "cancelled";
})(ContributionStatus || (exports.ContributionStatus = ContributionStatus = {}));
//# sourceMappingURL=enums.js.map