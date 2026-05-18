using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace WeatherAPI.Migrations
{
    /// <inheritdoc />
    public partial class ExpandAppointments : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "AppointmentTime",
                table: "Appointments",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<decimal>(
                name: "ApprovalThreshold",
                table: "Appointments",
                type: "numeric",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "AssignedTechnicianId",
                table: "Appointments",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "AssignedTechnicianName",
                table: "Appointments",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "CurrentOdometer",
                table: "Appointments",
                type: "integer",
                nullable: true);

            migrationBuilder.AddColumn<bool>(
                name: "DeliveryRequired",
                table: "Appointments",
                type: "boolean",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<decimal>(
                name: "DiagnosisFee",
                table: "Appointments",
                type: "numeric",
                nullable: true);

            migrationBuilder.AddColumn<decimal>(
                name: "EstimatedCost",
                table: "Appointments",
                type: "numeric",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "EstimatedDuration",
                table: "Appointments",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "FuelLevel",
                table: "Appointments",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<bool>(
                name: "HasNoiseVibration",
                table: "Appointments",
                type: "boolean",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<string>(
                name: "InspectionAreas",
                table: "Appointments",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "InternalNotes",
                table: "Appointments",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<bool>(
                name: "IsBreakdownEmergency",
                table: "Appointments",
                type: "boolean",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<string>(
                name: "PartsRequired",
                table: "Appointments",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "PaymentMethodPreference",
                table: "Appointments",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "PickupAddress",
                table: "Appointments",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<bool>(
                name: "PickupRequired",
                table: "Appointments",
                type: "boolean",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<string>(
                name: "PreferredContactMethod",
                table: "Appointments",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "PreferredPickupTime",
                table: "Appointments",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "Priority",
                table: "Appointments",
                type: "text",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<int>(
                name: "QueueNumber",
                table: "Appointments",
                type: "integer",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "ServiceBay",
                table: "Appointments",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "SpecificComplaint",
                table: "Appointments",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<bool>(
                name: "WaitingAtGarage",
                table: "Appointments",
                type: "boolean",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<string>(
                name: "WarningLights",
                table: "Appointments",
                type: "text",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "AppointmentTime",
                table: "Appointments");

            migrationBuilder.DropColumn(
                name: "ApprovalThreshold",
                table: "Appointments");

            migrationBuilder.DropColumn(
                name: "AssignedTechnicianId",
                table: "Appointments");

            migrationBuilder.DropColumn(
                name: "AssignedTechnicianName",
                table: "Appointments");

            migrationBuilder.DropColumn(
                name: "CurrentOdometer",
                table: "Appointments");

            migrationBuilder.DropColumn(
                name: "DeliveryRequired",
                table: "Appointments");

            migrationBuilder.DropColumn(
                name: "DiagnosisFee",
                table: "Appointments");

            migrationBuilder.DropColumn(
                name: "EstimatedCost",
                table: "Appointments");

            migrationBuilder.DropColumn(
                name: "EstimatedDuration",
                table: "Appointments");

            migrationBuilder.DropColumn(
                name: "FuelLevel",
                table: "Appointments");

            migrationBuilder.DropColumn(
                name: "HasNoiseVibration",
                table: "Appointments");

            migrationBuilder.DropColumn(
                name: "InspectionAreas",
                table: "Appointments");

            migrationBuilder.DropColumn(
                name: "InternalNotes",
                table: "Appointments");

            migrationBuilder.DropColumn(
                name: "IsBreakdownEmergency",
                table: "Appointments");

            migrationBuilder.DropColumn(
                name: "PartsRequired",
                table: "Appointments");

            migrationBuilder.DropColumn(
                name: "PaymentMethodPreference",
                table: "Appointments");

            migrationBuilder.DropColumn(
                name: "PickupAddress",
                table: "Appointments");

            migrationBuilder.DropColumn(
                name: "PickupRequired",
                table: "Appointments");

            migrationBuilder.DropColumn(
                name: "PreferredContactMethod",
                table: "Appointments");

            migrationBuilder.DropColumn(
                name: "PreferredPickupTime",
                table: "Appointments");

            migrationBuilder.DropColumn(
                name: "Priority",
                table: "Appointments");

            migrationBuilder.DropColumn(
                name: "QueueNumber",
                table: "Appointments");

            migrationBuilder.DropColumn(
                name: "ServiceBay",
                table: "Appointments");

            migrationBuilder.DropColumn(
                name: "SpecificComplaint",
                table: "Appointments");

            migrationBuilder.DropColumn(
                name: "WaitingAtGarage",
                table: "Appointments");

            migrationBuilder.DropColumn(
                name: "WarningLights",
                table: "Appointments");
        }
    }
}
