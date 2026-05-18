using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace WeatherAPI.Migrations
{
    /// <inheritdoc />
    public partial class ExpandPartRequests : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "FulfillmentMethod",
                table: "PartRequests",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<bool>(
                name: "NeedsInstallation",
                table: "PartRequests",
                type: "boolean",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<string>(
                name: "PartCategory",
                table: "PartRequests",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "PhotoPaths",
                table: "PartRequests",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "PlateNumber",
                table: "PartRequests",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<DateTime>(
                name: "PreferredAppointmentDate",
                table: "PartRequests",
                type: "timestamp with time zone",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "PreferredBrand",
                table: "PartRequests",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "Quantity",
                table: "PartRequests",
                type: "integer",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.AddColumn<string>(
                name: "Urgency",
                table: "PartRequests",
                type: "text",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<int>(
                name: "VehicleId",
                table: "PartRequests",
                type: "integer",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "VehicleMake",
                table: "PartRequests",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "VehicleModel",
                table: "PartRequests",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "VehicleYear",
                table: "PartRequests",
                type: "integer",
                nullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_PartRequests_VehicleId",
                table: "PartRequests",
                column: "VehicleId");

            migrationBuilder.AddForeignKey(
                name: "FK_PartRequests_Vehicles_VehicleId",
                table: "PartRequests",
                column: "VehicleId",
                principalTable: "Vehicles",
                principalColumn: "Id");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_PartRequests_Vehicles_VehicleId",
                table: "PartRequests");

            migrationBuilder.DropIndex(
                name: "IX_PartRequests_VehicleId",
                table: "PartRequests");

            migrationBuilder.DropColumn(
                name: "FulfillmentMethod",
                table: "PartRequests");

            migrationBuilder.DropColumn(
                name: "NeedsInstallation",
                table: "PartRequests");

            migrationBuilder.DropColumn(
                name: "PartCategory",
                table: "PartRequests");

            migrationBuilder.DropColumn(
                name: "PhotoPaths",
                table: "PartRequests");

            migrationBuilder.DropColumn(
                name: "PlateNumber",
                table: "PartRequests");

            migrationBuilder.DropColumn(
                name: "PreferredAppointmentDate",
                table: "PartRequests");

            migrationBuilder.DropColumn(
                name: "PreferredBrand",
                table: "PartRequests");

            migrationBuilder.DropColumn(
                name: "Quantity",
                table: "PartRequests");

            migrationBuilder.DropColumn(
                name: "Urgency",
                table: "PartRequests");

            migrationBuilder.DropColumn(
                name: "VehicleId",
                table: "PartRequests");

            migrationBuilder.DropColumn(
                name: "VehicleMake",
                table: "PartRequests");

            migrationBuilder.DropColumn(
                name: "VehicleModel",
                table: "PartRequests");

            migrationBuilder.DropColumn(
                name: "VehicleYear",
                table: "PartRequests");
        }
    }
}
