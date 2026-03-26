let seq = 1
const users = new Map()

export const demoAddUser = (data) => {
  const id = String(seq++)
  const user = {
    _id: id,
    firstName: data.firstName,
    lastName: data.lastName,
    email: data.email.toLowerCase(),
    password: data.password,
    role: data.role || 'Student',
    approved: false,
    gender: data.gender,
    hometown: data.hometown,
    dateOfBirth: data.dateOfBirth,
    rollNumber: data.rollNumber,
    contactNumber: data.contactNumber,
    yearOfPassing: data.yearOfPassing ? Number(data.yearOfPassing) : undefined
  }
  users.set(id, user)
  return user
}

export const demoFindByEmail = (email) => {
  email = (email || '').toLowerCase()
  for (const u of users.values()) {
    if (u.email === email) return u
  }
  return null
}

export const demoGetById = (id) => users.get(String(id)) || null

export const demoListUsers = (filter = {}) => {
  const arr = Array.from(users.values())
  if (filter.role) return arr.filter(u => u.role === filter.role)
  return arr
}

export const demoApprove = (id) => {
  const u = users.get(String(id))
  if (!u) return null
  u.approved = true
  users.set(String(id), u)
  return u
}

export const demoDelete = (id) => {
  return users.delete(String(id))
}
