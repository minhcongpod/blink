// Screens added per feature area (Kinh doanh, Tài khoản, đợt 2...)
import Business from "./Business";
import Account, { AccountInfo, Branches, LoginMethods } from "./Account";
import { BankPicker, BookingConfig, Commission, CommissionEdit, LabelEditor, Labels, StoreSetup, TimeWheelSheet } from "./Setup";
import DateRange from "./sheets/DateRange";
import { BranchList, BranchSuccess, CreateBranch } from "./Branches";
import { PlanCancel, PlanHistory, PlanHome, PlanRenew, PlanRequests, PlanReview, PlanUpgrade } from "./Plan";
import { InviteCreate, InviteDetail, StaffDetail, StaffInvite, StaffList, StaffReasonSheet, StaffRoleSheet, StaffStatusSheet } from "./Staff";
import { AppointManager, ManagerInvite, Managers, PermClearDialog, PermLockedSheet, PermOverrideSheet, PickBranch, RevokeManagerSheet, RoleEdit, RolePerms, RoleSaveDialog, StaffPerms } from "./StaffPerms";
import { Cashier, CashierDisableSheet, CashierPassword, CashierResetSheet } from "./Cashier";
import { CtvInviteSheet, CtvList } from "./Ctv";
import { ContactEdit, ContactList } from "./Contacts";
import { PartnerDetail, PartnerList, PartnerRequestSheet, PartnerStatusSheet } from "./Partners";
import { Forgot, LoginPassword, Otp, Register } from "./onboard/Auth";
import { GenderSheet, KycCamera, NewAccount, RegSuccess, RegWelcome } from "./onboard/NewUser";
import { StoreInfo } from "./StoreInfo";
import { Notifications } from "./Notifications";
import FloorsRooms, { PickFloor, RoomEditor } from "./FloorsRooms";

const RegisterRestaurant = () => <CreateBranch mode="register" />;

export const TABS = { business: Business, account: Account };
export const SCREENS = {
  "account-info": AccountInfo,
  "store-info": StoreInfo,
  notifications: Notifications,
  "store-setup": StoreSetup,
  "booking-config": BookingConfig,
  labels: Labels,
  commission: Commission,
  "floors-rooms": FloorsRooms,
  "room-editor": RoomEditor,
  "branch-list": BranchList,
  "branch-create": CreateBranch,
  "branch-success": BranchSuccess,
  plan: PlanHome,
  "plan-upgrade": PlanUpgrade,
  "plan-renew": PlanRenew,
  "plan-review": PlanReview,
  "plan-requests": PlanRequests,
  "plan-history": PlanHistory,
  staff: StaffList,
  "staff-detail": StaffDetail,
  "staff-invite": StaffInvite,
  "invite-detail": InviteDetail,
  "role-perms": RolePerms,
  "role-edit": RoleEdit,
  "staff-perms": StaffPerms,
  managers: Managers,
  "appoint-manager": AppointManager,
  "manager-invite": ManagerInvite,
  cashier: Cashier,
  "cashier-password": CashierPassword,
  ctv: CtvList,
  contacts: ContactList,
  "contact-edit": ContactEdit,
  partners: PartnerList,
  "auth-password": LoginPassword,
  "auth-register": Register,
  "auth-otp": Otp,
  "auth-forgot": Forgot,
  "nu-account": NewAccount,
  "nu-register": RegisterRestaurant,
  "kyc-camera": KycCamera,
  "reg-welcome": RegWelcome,
  "partner-detail": PartnerDetail,
};
export const SHEETS = {
  "date-range": { C: DateRange },
  branches: { C: Branches },
  "login-methods": { C: LoginMethods },
  "time-wheel": { C: TimeWheelSheet },
  "label-editor": { C: LabelEditor },
  "commission-edit": { C: CommissionEdit },
  "bank-picker": { C: BankPicker },
  "pick-floor": { C: PickFloor },
  "plan-cancel": { C: PlanCancel, className: "bg-surface" },
  "staff-status": { C: StaffStatusSheet },
  "staff-reason": { C: StaffReasonSheet },
  "staff-role": { C: StaffRoleSheet },
  "invite-create": { C: InviteCreate },
  "role-save": { C: RoleSaveDialog, kind: "dialog", px: "px-[16px]" },
  "perm-override": { C: PermOverrideSheet },
  "perm-clear": { C: PermClearDialog, kind: "dialog", px: "px-[16px]" },
  "perm-locked": { C: PermLockedSheet },
  "pick-branch": { C: PickBranch },
  "revoke-manager": { C: RevokeManagerSheet },
  "cashier-reset": { C: CashierResetSheet },
  "cashier-disable": { C: CashierDisableSheet },
  "nu-gender": { C: GenderSheet },
  "reg-success": { C: RegSuccess, kind: "dialog" },
  "partner-status": { C: PartnerStatusSheet },
  "partner-request": { C: PartnerRequestSheet },
  "ctv-invite": { C: CtvInviteSheet, className: "!rounded-none bg-transparent px-[8px] pb-[8px]" },
};
