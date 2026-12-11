import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { PasswordModule } from 'primeng/password';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { ToastModule } from 'primeng/toast';
import { CardModule } from 'primeng/card';
import { MessageService } from 'primeng/api';
import { Component, Input, OnInit } from '@angular/core';
import { User, Role, Permission } from '../../../services/auth.service'
import { AbstractControl, FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { UserService, CreateUserData, UpdateUserData } from '../../../services/user.service'
import { CommonModule } from '@angular/common';
import { ToggleSwitchModule } from 'primeng/toggleswitch';
import { CheckboxModule } from 'primeng/checkbox';

import { AvatarUploadComponent } from "../../uploads/avatar-upload/avatar-upload.component";
import { environment } from '../../../../environments/environment';

@Component({
    selector: 'app-user-management',
    imports: [CommonModule, FormsModule, ReactiveFormsModule, TableModule, ButtonModule, PasswordModule, 
      DialogModule, InputTextModule, ToastModule, AvatarUploadComponent,ToggleSwitchModule,CheckboxModule,CardModule],
    providers: [MessageService],
    templateUrl: './user-management.component.html',
    styleUrl: './user-management.component.scss'
})
export class UserManagementComponent implements OnInit {
  @Input() selectedItem: string | undefined;
  public statusOptions: Array<{ text: string; value: string }> = [
    { text: 'Todos', value: '' },
    { text: 'Activos', value: 'active' },
    { text: 'Inactivos', value: 'inactive' }
  ];

  public correoList: Array<string> = [

  ];
  public url:string = environment.ApiPocketBase

  Math = Math;
  // users: User[] = [];
  users: { data: User[]; total: number } = { data: [], total: 0 };
  availableRoles: Role[] = [];
  loading = false;
  submitting = false;
  showModal = false;
  editingUser: User | null = null;
  searchTerm = '';
  statusFilter: any;
  currentPage = 1;
  itemsPerPage = 10;
  totalItems = 0;
  totalPages = 0;
 
  userForm: FormGroup;
  selectedRoles: string[] = [];

  roles: Role[] = [];
  permissions: Permission[] = [];

  loadingRoles = false;
  loadingPermissions = false;
  submittingRole = false;
  submittingPermission = false;

  showRoleModal = false;
  showPermissionModal = false;
  editingRole: Role | null = null;
  editingPermission: Permission | null = null;

  roleForm: FormGroup;
  permissionForm: FormGroup;
  selectedPermissions: string[] = [];

  public currentAvatarUrl: string = '';

  constructor(
    private userService: UserService,
    private formBuilder: FormBuilder, private notificationService: MessageService
  ) {

    this.userForm = this.formBuilder.group({
      name: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
      password: ['',[Validators.required, Validators.minLength(8)]],
      passwordConfirm: ['',[Validators.required, Validators.minLength(8)]],
      active: [true]
    }, { validators: this.passwordsMatchValidator });
      // ----------------------

    this.roleForm = this.formBuilder.group({
      name: ['', [Validators.required]],
      description: [''],
      active: [true]
    });

    this.permissionForm = this.formBuilder.group({
      module: ['', [Validators.required]],
      action: ['', [Validators.required]],
      description: ['']
    });

  }
    // Validador personalizado
  // ----------------------
  passwordsMatchValidator(group: AbstractControl) {
    const password = group.get('password')?.value;
    const confirmation = group.get('passwordConfirm')?.value;
    return password && confirmation && password !== confirmation
      ? { passwordsMismatch: true }
      : null;
  }

  ngOnInit(): void {
    this.loadUsers();
    this.loadRoles();
    this.loadPermissions()
    this.currentAvatarUrl = this.editingUser?.avatar ? this.getAvatarUrl(this.editingUser.id, this.editingUser.avatar) : '';
  }
  loademail() {

  }
  public onPageChange(event: { first: number; rows: number }): void {
    this.currentPage = event.first / event.rows + 1;
    this.itemsPerPage = event.rows;
    this.loadUsers();
  }

  loadUsers(): void {
    this.loading = true;
    let filter = '';

    if (this.searchTerm) {
      const term = JSON.stringify(this.searchTerm);
      filter += `(name ~ ${term} || email ~ ${term})`;
    }

    if (this.statusFilter) {
      const activeFilter = this.statusFilter === 'active' ? 'active = true' : 'active = false';
      filter = filter ? `${filter} && ${activeFilter}` : activeFilter;
    }

    this.userService.getUsers(this.currentPage, this.itemsPerPage, filter)
      .subscribe({
        next: (response) => {
          // this.users = response.items;
          this.users = {
            data: response.items,
            total: response.totalItems
          };
          this.totalItems = response.totalItems;
          this.totalPages = response.totalPages;
          this.loading = false;

        },
        error: (error) => {
          console.error('Error loading users:', error);
          this.loading = false;
          console.error('Detalles:', error.data);
        }
      });
  }

  loadRoles(): void {
    this.loadingRoles = true;
    this.userService.getRoles().subscribe({
      next: (response) => {
        this.availableRoles = response.items.filter(role => role.active);
        this.roles = response.items;

        this.loadingRoles = false;
      },
      error: (error) => {
        this.loadingRoles = false;
        console.error('Error loading roles:', error);
        console.error('Detalles:', error.data);
      }
    });
  }

  loadPermissions(): void {
    this.loadingPermissions = true;
    this.userService.getPermissions().subscribe({
      next: (permissions) => {
        this.permissions = permissions;

        this.loadingPermissions = false;
      },
      error: (error) => {
        console.error('Error loading permissions:', error);
        this.loadingPermissions = false;
      }
    });
  }

  onSearch(): void {
    this.currentPage = 1;
    this.loadUsers();
  }

  openCreateModal(): void {
    this.editingUser = null;
    this.selectedRoles = [];
    this.userForm.reset({ active: true });
    this.userForm.get('password')?.setValidators([Validators.required, Validators.minLength(8)]);
    this.userForm.get('passwordConfirm')?.setValidators([Validators.required, Validators.minLength(8)]);
    this.showModal = true;
  }

  openEditModal(user: User): void {
    this.editingUser = user;

    this.selectedRoles = user.roles?.map(role => role.id) || [];
    this.userForm.patchValue({
      name: user.name,
      email: user.email,
      active: user.active,
      avatar: this.currentAvatarUrl,
    });
    this.userForm.get('password')?.clearValidators();
    this.userForm.get('passwordConfirm')?.clearValidators();
    if (this.editingUser.avatar) {
      this.currentAvatarUrl = this.getAvatarUrl(this.editingUser.id, this.editingUser.avatar);

    } else {
      this.currentAvatarUrl = '';
    }
    this.showModal = true;
  }

  closeModal(): void {
    this.showModal = false;
    this.editingUser = null;
    this.selectedRoles = [];
    this.userForm.reset();
  }

  onRoleChange(event: any, roleId: string): void {
    if (event.target.checked) {
      this.selectedRoles.push(roleId);

    } else {
      this.selectedRoles = this.selectedRoles.filter(id => id !== roleId);

    }
  }

  onSubmit(): void {
    if (this.userForm.valid) {
      this.submitting = true;

      const formData = this.userForm.value;

      if (this.editingUser) {
        // Actualizar usuario
        const updateData: UpdateUserData = {
          name: formData.name,
          email: formData.email,
          active: formData.active,
          roles: this.selectedRoles,
        };
        this.userService.updateUser(this.editingUser.id, updateData).subscribe({
          next: () => {
            this.loadUsers();
            this.closeModal();
            this.submitting = false;
          },
          error: (error) => {
            console.error('Error updating user:', error);
            this.submitting = false;
          }
        });
      } else {
        // Crear usuario
        const createData: CreateUserData = {
          name: formData.name,
          email: formData.email,
          password: formData.password,
          passwordConfirm: formData.passwordConfirm,
          active: formData.active,
          roles: this.selectedRoles
        };

        this.userService.createUser(createData).subscribe({
          next: () => {
            this.loadUsers();
            this.closeModal();
            this.submitting = false;
              this.notificationService.add({ severity: 'success', detail: "Se ha creado exitosamente el usuario "+ createData.name, life: 2500 });

          },
          error: (error) => {
            this.notificationService.add({ severity: 'warn', detail: JSON.stringify(error.message), life: 2500 });
            console.error('Error creating user:', error);
            console.error('Detalles:', error.message);
            this.submitting = false;
          }
        });
      }
    }
  }

  confirmDelete(user: User): void {
    if (confirm(`¿Estás seguro de que quieres eliminar al usuario ${user.name}?`)) {
      this.userService.deleteUser(user.id).subscribe({
        next: () => {
          this.loadUsers();
        },
        error: (error) => {
          console.error('Error deleting user:', error);
          alert('Error al eliminar el usuario');
        }
      });
    }
  }

  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
      this.loadUsers();
    }
  }

  getPageNumbers(): number[] {
    const pages: number[] = [];
    const maxPages = 5;
    const startPage = Math.max(1, this.currentPage - Math.floor(maxPages / 2));
    const endPage = Math.min(this.totalPages, startPage + maxPages - 1);

    for (let i = startPage; i <= endPage; i++) {
      pages.push(i);
    }
    return pages;
  }

  // ========== GESTIÓN DE ROLES ==========
  openRoleModal(): void {
    this.editingRole = null;
    this.selectedPermissions = [];
    this.roleForm.reset({ active: true });
    this.showRoleModal = true;
  }

  editRole(role: Role): void {
    this.editingRole = role;
    this.selectedPermissions = role.permissions?.map(p => p.id) || [];
    this.roleForm.patchValue({
      name: role.name,
      description: role.description,
      active: role.active
    });
    this.showRoleModal = true;
  }

  closeRoleModal(): void {
    this.showRoleModal = false;
    this.editingRole = null;
    this.selectedPermissions = [];
    this.roleForm.reset();
  }

  onPermissionChange(event: any, permissionId: string): void {
    if (event.target.checked) {
      this.selectedPermissions.push(permissionId);
    } else {
      this.selectedPermissions = this.selectedPermissions.filter(id => id !== permissionId);
    }
  }

  onSubmitRole(): void {
    if (this.roleForm.valid) {
      this.submittingRole = true;
      const formData = { ...this.roleForm.value, permissions: this.selectedPermissions };

      const operation = this.editingRole
        ? this.userService.updateRole(this.editingRole.id, formData)
        : this.userService.createRole(formData);

      operation.subscribe({
        next: () => {
          this.loadRoles();
          this.closeRoleModal();
          this.submittingRole = false;
        },
        error: (error) => {
          console.error('Error saving role:', error);
          this.submittingRole = false;
        }
      });
    }
  }

  confirmDeleteRole(role: Role): void {
    if (confirm(`¿Estás seguro de que quieres eliminar el rol "${role.name}"?`)) {
      this.userService.deleteRole(role.id).subscribe({
        next: () => {
          this.loadRoles();
        },
        error: (error) => {
          console.error('Error deleting role:', error);
          alert('Error al eliminar el rol');
        }
      });
    }
  }

  // ========== GESTIÓN DE PERMISOS ==========
  openPermissionModal(): void {
    this.editingPermission = null;
    this.permissionForm.reset();
    this.showPermissionModal = true;
  }

  editPermission(permission: Permission): void {
    this.editingPermission = permission;
    this.permissionForm.patchValue({
      module: permission.module,
      action: permission.action,
      description: permission.description
    });
    this.showPermissionModal = true;
  }

  closePermissionModal(): void {
    this.showPermissionModal = false;
    this.editingPermission = null;
    this.permissionForm.reset();
  }

  onSubmitPermission(): void {
    if (this.permissionForm.valid) {
      this.submittingPermission = true;
      const formData = this.permissionForm.value;

      const operation = this.editingPermission
        ? this.userService.updatePermission(this.editingPermission.id, formData)
        : this.userService.createPermission(formData);

      operation.subscribe({
        next: () => {
          this.loadPermissions();
          this.loadRoles(); // Recargar roles para actualizar permisos
          this.closePermissionModal();
          this.submittingPermission = false;
        },
        error: (error) => {
          console.error('Error saving permission:', error);
          this.submittingPermission = false;
        }
      });
    }
  }

  confirmDeletePermission(permission: Permission): void {
    if (confirm(`¿Estás seguro de que quieres eliminar el permiso "${permission.module}: ${permission.action}"?`)) {
      this.userService.deletePermission(permission.id).subscribe({
        next: () => {
          this.loadPermissions();
          this.loadRoles(); // Recargar roles para actualizar permisos
        },
        error: (error) => {
          console.error('Error deleting permission:', error);
          alert('Error al eliminar el permiso');
        }
      });
    }
  }

  // ========== MÉTODOS AUXILIARES ==========
  getPermissionsByModule(): { name: string, permissions: Permission[] }[] {
    const modules: { [key: string]: Permission[] } = {};

    this.permissions.forEach(permission => {
      if (!modules[permission.module]) {
        modules[permission.module] = [];
      }
      modules[permission.module].push(permission);
    });

    return Object.keys(modules).map(moduleName => ({
      name: moduleName,
      permissions: modules[moduleName]
    }));
  }
  //===============================MANEJO DE AVATARES=============================
  onAvatarChanged(avatarUrl: string): void {

    // El avatar se actualiza automáticamente en PocketBase
    // Solo necesitamos recargar la lista si es necesario
    this.currentAvatarUrl = avatarUrl;
    if (this.editingUser) {
      this.editingUser.avatar = avatarUrl;
    }
  }
  // Propiedad para mantener la URL actual del avatar

  // Cuando se emite un cambio de avatar desde el componente hijo
  // onAvatarChanged(newUrl: string): void {
  //   // Actualiza la URL temporal que usamos en el template
  //   this.currentAvatarUrl = newUrl;

  //   // Si editingUser existe, actualizamos su avatar
  //   if (this.editingUser) {
  //     this.editingUser.avatar = newUrl;
  //   }
  // }

  onAvatarUploadError(error: string): void {
    console.error('Avatar upload error:', error);
    // Mostrar toast o mensaje de error
  }

  // getAvatarUrl(userId: string, avatar: string): string {
  //   if (!avatar) return '';
  //   return `http://localhost:8090/api/files/users/${userId}/${avatar}`;
  // }

  getAvatarUrl(userId: string | undefined, avatar: string | undefined): string {

    if (!avatar) return '';
    // Construir URL del avatar desde PocketBase
    const url_completa = `${this.url}/api/files/users/${this.editingUser?.id}/${avatar}`;

    return url_completa
  }
}
