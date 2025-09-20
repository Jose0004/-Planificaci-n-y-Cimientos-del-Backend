import { Injectable, UnauthorizedException, ConflictException } from '@nestjs/common'
import { UsersService } from '../users/users.service'
import { JwtService } from '@nestjs/jwt'
import * as bcrypt from 'bcryptjs'
@Injectable()
export class AuthService {
  constructor(private users: UsersService, private jwt: JwtService) {}
  async register(name: string, email: string, password: string) {
    const exists = await this.users.findByEmail(email)
    if (exists) throw new ConflictException('Email already in use')
    const hash = await bcrypt.hash(password, 10)
    const user = await this.users.create({ name, email, password: hash })
    const payload = { sub: user.id, email: user.email, role: user.role }
    const access_token = await this.jwt.signAsync(payload)
    return { access_token, user: { id: user.id, name: user.name, email: user.email, role: user.role } }
  }
  async login(email: string, password: string) {
    const user = await this.users.findByEmail(email)
    if (!user) throw new UnauthorizedException('Invalid credentials')
    const ok = await bcrypt.compare(password, user.password)
    if (!ok) throw new UnauthorizedException('Invalid credentials')
    const payload = { sub: user.id, email: user.email, role: user.role }
    const access_token = await this.jwt.signAsync(payload)
    return { access_token, user: { id: user.id, name: user.name, email: user.email, role: user.role } }
  }
}
