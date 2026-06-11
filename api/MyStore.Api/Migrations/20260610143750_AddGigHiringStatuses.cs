using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace MyStore.Api.Migrations
{
    /// <inheritdoc />
    public partial class AddGigHiringStatuses : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<Guid>(
                name: "HiredHunterId",
                table: "Gigs",
                type: "uuid",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "Status",
                table: "Gigs",
                type: "character varying(24)",
                maxLength: 24,
                nullable: false,
                defaultValue: "Open");

            migrationBuilder.AddColumn<string>(
                name: "Status",
                table: "GigApplications",
                type: "character varying(24)",
                maxLength: 24,
                nullable: false,
                defaultValue: "Pending");

            migrationBuilder.CreateIndex(
                name: "IX_Gigs_HiredHunterId",
                table: "Gigs",
                column: "HiredHunterId");

            migrationBuilder.AddForeignKey(
                name: "FK_Gigs_ApplicationUsers_HiredHunterId",
                table: "Gigs",
                column: "HiredHunterId",
                principalTable: "ApplicationUsers",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Gigs_ApplicationUsers_HiredHunterId",
                table: "Gigs");

            migrationBuilder.DropIndex(
                name: "IX_Gigs_HiredHunterId",
                table: "Gigs");

            migrationBuilder.DropColumn(
                name: "HiredHunterId",
                table: "Gigs");

            migrationBuilder.DropColumn(
                name: "Status",
                table: "Gigs");

            migrationBuilder.DropColumn(
                name: "Status",
                table: "GigApplications");
        }
    }
}
