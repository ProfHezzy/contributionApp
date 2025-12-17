"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.GroupMember = exports.GroupRole = void 0;
const typeorm_1 = require("typeorm");
const base_entity_1 = require("./base.entity");
const group_entity_1 = require("./group.entity");
const user_entity_1 = require("./user.entity");
var GroupRole;
(function (GroupRole) {
    GroupRole["ADMIN"] = "admin";
    GroupRole["MODERATOR"] = "moderator";
    GroupRole["MEMBER"] = "member";
})(GroupRole || (exports.GroupRole = GroupRole = {}));
let GroupMember = class GroupMember extends base_entity_1.BaseEntity {
    groupId;
    group;
    userId;
    user;
    role;
    joinedAt;
    isActive;
    payoutPosition;
    contributionScore;
};
exports.GroupMember = GroupMember;
__decorate([
    (0, typeorm_1.Column)({ name: 'group_id' }),
    (0, typeorm_1.Index)(),
    __metadata("design:type", String)
], GroupMember.prototype, "groupId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => group_entity_1.Group, (group) => group.members),
    (0, typeorm_1.JoinColumn)({ name: 'group_id' }),
    __metadata("design:type", group_entity_1.Group)
], GroupMember.prototype, "group", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'user_id' }),
    (0, typeorm_1.Index)(),
    __metadata("design:type", String)
], GroupMember.prototype, "userId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User),
    (0, typeorm_1.JoinColumn)({ name: 'user_id' }),
    __metadata("design:type", user_entity_1.User)
], GroupMember.prototype, "user", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: GroupRole,
        default: GroupRole.MEMBER,
    }),
    __metadata("design:type", String)
], GroupMember.prototype, "role", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'joined_at', type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' }),
    __metadata("design:type", Date)
], GroupMember.prototype, "joinedAt", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'is_active', default: true }),
    __metadata("design:type", Boolean)
], GroupMember.prototype, "isActive", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'payout_position', nullable: true }),
    __metadata("design:type", Number)
], GroupMember.prototype, "payoutPosition", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'contribution_score', type: 'decimal', precision: 10, scale: 2, default: 0 }),
    __metadata("design:type", Number)
], GroupMember.prototype, "contributionScore", void 0);
exports.GroupMember = GroupMember = __decorate([
    (0, typeorm_1.Entity)('group_members'),
    (0, typeorm_1.Index)(['groupId', 'userId'], { unique: true })
], GroupMember);
//# sourceMappingURL=group-member.entity.js.map