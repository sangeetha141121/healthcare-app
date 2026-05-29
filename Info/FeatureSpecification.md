## 🏥 Refined Feature Specification for Healthcare Appointment System

### 1. **Login System**
- Roles: **Admin**, **Doctor**, **Patient**
- Fields: `username`, `password`, `role`
- Authentication flow: role-based redirection to respective home pages.

---

### 2. **Pages**
- **Login Page**: Entry point for all roles.
- **Doctor Profile Page**: Personal, Educational, Clinic, Speciality info.
- **Patient Profile Page**: Personal, Medical info.
- **Doctor Home Page**: Dashboard for appointments, patient list.
- **Patient Home Page**: Dashboard with list of specialities, appointment booking.
- **Appointment Page**: Guided 3-step booking flow.
- **Appointment List Page**: Accessible by Admin, Doctor, Patient (role-based view).

---

### 3. **Doctor Profile**
- **Personal Information** (5 fields: Name, Age, Gender, Contact, Address)
- **Educational Information** (5 fields: Degree, College, Year, Certification, Experience)
- **Clinic Information** (5 fields: Clinic Name, Area, Fees, Contact)
- **Speciality Information** (e.g., Cardiology, Dermatology, Pediatrics)
- **Availability Information** (Available time based on Day [Mon, Tue, Wed, Thur, Fri, Sat, Sun])

---

### 4. **Patient Profile**
- **Personal Information** (5 fields: Name, Age, Gender, Contact, Address)
- **Medical Information** (5 fields: Allergy, Disease, Medication, Blood Group, History)

---

### 5. **Home Pages**
- **Doctor Home Page**: Appointment list, patient details, schedule management.
- **Patient Home Page**: Speciality list, doctor search, appointment booking shortcut.

---

### 6. **Appointment Workflow**
- **Step 1**: Select Speciality → Choose Doctor
- **Step 2**: View Doctor Availability (slots, timings)
- **Step 3**: Schedule Appointment (confirmation + notification)

---

### 7. **Appointment List**
- **Admin View**: All appointments across doctors/patients.
- **Doctor View**: Appointments with their patients.
- **Patient View**: Their own booked appointments.

---

## 🎯 Refined Prompt for Agent
*"Design a healthcare appointment system with role-based login (Admin, Doctor, Patient). Include pages for login, doctor profile, patient profile, home dashboards, and appointment booking. Doctor profiles should capture personal, educational, clinic, and speciality info. Patient profiles should capture personal and medical info. Appointment booking must follow a 3-step workflow (speciality & doctor selection, availability check, scheduling). Appointment lists should be role-specific (Admin: all, Doctor: own patients, Patient: own bookings)."*