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
exports.Group = exports.GroupStatus = exports.GroupVisibility = exports.GroupType = void 0;
const typeorm_1 = require("typeorm");
const base_entity_1 = require("./base.entity");
const user_entity_1 = require("./user.entity");
const group_member_entity_1 = require("./group-member.entity");
const group_contribution_entity_1 = require("./group-contribution.entity");
const message_entity_1 = require("./message.entity");
var GroupType;
(function (GroupType) {
    GroupType["ROTATIONAL"] = "rotational";
    GroupType["COLLECTIVE"] = "collective";
    GroupType["TARGET_BASED"] = "target_based";
    GroupType["CUSTOM"] = "custom";
})(GroupType || (exports.GroupType = GroupType = {}));
var GroupVisibility;
(function (GroupVisibility) {
    GroupVisibility["PUBLIC"] = "public";
    GroupVisibility["PRIVATE"] = "private";
    GroupVisibility["INVITE_ONLY"] = "invite_only";
})(GroupVisibility || (exports.GroupVisibility = GroupVisibility = {}));
var GroupStatus;
(function (GroupStatus) {
    GroupStatus["ACTIVE"] = "active";
    GroupStatus["PAUSED"] = "paused";
    GroupStatus["COMPLETED"] = "completed";
    GroupStatus["ARCHIVED"] = "archived";
})(GroupStatus || (exports.GroupStatus = GroupStatus = {}));
let Group = class Group extends base_entity_1.BaseEntity {
    creatorId;
    creator;
    name;
    description;
    type;
    visibility;
    maxMembers;
    status;
    imageUrl;
    members;
    contributions;
    messages;
};
exports.Group = Group;
__decorate([
    (0, typeorm_1.Column)({ name: 'creator_id' }),
    (0, typeorm_1.Index)(),
    __metadata("design:type", String)
], Group.prototype, "creatorId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User),
    (0, typeorm_1.JoinColumn)({ name: 'creator_id' }),
    __metadata("design:type", user_entity_1.User)
], Group.prototype, "creator", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", String)
], Group.prototype, "name", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    __metadata("design:type", String)
], Group.prototype, "description", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: GroupType,
    }),
    __metadata("design:type", String)
], Group.prototype, "type", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: GroupVisibility,
        default: GroupVisibility.PUBLIC,
    }),
    __metadata("design:type", String)
], Group.prototype, "visibility", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'max_members', default: 50 }),
    __metadata("design:type", Number)
], Group.prototype, "maxMembers", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: GroupStatus,
        default: GroupStatus.ACTIVE,
    }),
    __metadata("design:type", String)
], Group.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'image_url', nullable: true }),
    __metadata("design:type", String)
], Group.prototype, "imageUrl", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => group_member_entity_1.GroupMember, (member) => member.group),
    __metadata("design:type", Array)
], Group.prototype, "members", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => group_contribution_entity_1.GroupContribution, (contribution) => contribution.group),
    __metadata("design:type", Array)
], Group.prototype, "contributions", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => message_entity_1.Message, (message) => message.group),
    __metadata("design:type", Array)
], Group.prototype, "messages", void 0);
exports.Group = Group = __decorate([
    (0, typeorm_1.Entity)('groups')
], Group);
//# sourceMappingURL=group.entity.js.map