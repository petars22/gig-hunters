using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace MyStore.Api.Migrations
{
    /// <inheritdoc />
    public partial class AddGigMeetings : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "GigMeetings",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    GigApplicationId = table.Column<Guid>(type: "uuid", nullable: false),
                    GigId = table.Column<Guid>(type: "uuid", nullable: false),
                    ProviderId = table.Column<Guid>(type: "uuid", nullable: false),
                    HunterId = table.Column<Guid>(type: "uuid", nullable: false),
                    ScheduledAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    Message = table.Column<string>(type: "character varying(1000)", maxLength: 1000, nullable: true),
                    Status = table.Column<string>(type: "character varying(24)", maxLength: 24, nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_GigMeetings", x => x.Id);
                    table.ForeignKey(
                        name: "FK_GigMeetings_ApplicationUsers_HunterId",
                        column: x => x.HunterId,
                        principalTable: "ApplicationUsers",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_GigMeetings_ApplicationUsers_ProviderId",
                        column: x => x.ProviderId,
                        principalTable: "ApplicationUsers",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_GigMeetings_GigApplications_GigApplicationId",
                        column: x => x.GigApplicationId,
                        principalTable: "GigApplications",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_GigMeetings_Gigs_GigId",
                        column: x => x.GigId,
                        principalTable: "Gigs",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_GigMeetings_GigApplicationId",
                table: "GigMeetings",
                column: "GigApplicationId");

            migrationBuilder.CreateIndex(
                name: "IX_GigMeetings_GigId",
                table: "GigMeetings",
                column: "GigId");

            migrationBuilder.CreateIndex(
                name: "IX_GigMeetings_HunterId",
                table: "GigMeetings",
                column: "HunterId");

            migrationBuilder.CreateIndex(
                name: "IX_GigMeetings_ProviderId",
                table: "GigMeetings",
                column: "ProviderId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "GigMeetings");
        }
    }
}
