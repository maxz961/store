import { Controller, Get, Post, Put, Param, Body, Query, UseGuards } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { Throttle } from "@nestjs/throttler";
import { OrdersService } from "./orders.service";
import { CreateOrderDto } from "./dto/create-order.dto";
import { UpdateOrderStatusDto } from "./dto/update-order-status.dto";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { RolesGuard } from "../auth/guards/roles.guard";
import { Roles } from "../auth/decorators/roles.decorator";
import { GetUser } from "../auth/decorators/get-user.decorator";
import { Role, OrderStatus } from "@store/shared";
import type { User } from "@store/shared";

@ApiTags('Orders')
@Controller("orders")
@UseGuards(JwtAuthGuard)
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post()
  @Throttle({ default: { ttl: 60000, limit: 10 } })
  create(@GetUser() user: User, @Body() dto: CreateOrderDto) {
    return this.ordersService.create(user.id, dto);
  }

  @Get("my")
  findMy(@GetUser() user: User, @Query("page") page?: number) {
    return this.ordersService.findAllForUser(user.id, page);
  }

  @Get("admin")
  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN, Role.MANAGER)
  findAll(
    @Query("page") page?: number,
    @Query("limit") limit?: number,
    @Query("status") status?: OrderStatus,
    @Query("sortBy") sortBy?: 'createdAt' | 'totalAmount',
    @Query("sortOrder") sortOrder?: 'asc' | 'desc',
  ) {
    return this.ordersService.findAll(page, limit, status, sortBy, sortOrder);
  }

  @Get(":id")
  findOne(@GetUser() user: User, @Param("id") id: string) {
    return this.ordersService.findById(id, user.id, user.role);
  }

  @Put(":id/status")
  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN, Role.MANAGER)
  updateStatus(@Param("id") id: string, @Body() dto: UpdateOrderStatusDto) {
    return this.ordersService.updateStatus(id, dto);
  }
}
