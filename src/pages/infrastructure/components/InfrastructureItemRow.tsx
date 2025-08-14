import React from "react";
import { Row, Col, Typography, Radio } from "antd";
import type { ThemeMode } from "../../../contexts/AppSettingsContext";

export interface InfrastructureItem {
	id: number;
	label: string;
	hasStatus: boolean;
}

export const infrastructureItemsData: InfrastructureItem[] = [
	{ id: 1, label: "បន្ទប់ពិសោធន៍", hasStatus: true },
	{ id: 2, label: "បណ្ណាល័យ", hasStatus: true },
	{ id: 3, label: "បន្ទប់ប្រឹក្សាគរុកោសល្យ", hasStatus: true },
	{ id: 4, label: "បន្ទប់កុំព្យូទ័រ", hasStatus: true },
	{ id: 5, label: "រោងជាង", hasStatus: true },
	{ id: 6, label: "ទីលានកីឡា", hasStatus: true },
	{ id: 7, label: "សួនបំណិនជីវិត", hasStatus: true },
	{ id: 8, label: "កន្លែងកុមារលេង", hasStatus: true },
	{ id: 9, label: "បន្ទប់សុខភាព", hasStatus: true },
	{ id: 10, label: "របង-ខ្លោងទ្វារ", hasStatus: false },
	{ id: 11, label: "បង្គន់អនាម័យ", hasStatus: true },
	{ id: 12, label: "កន្លែងលាងដៃ", hasStatus: true },
	{ id: 13, label: "បណ្តាញអគ្គិសនី", hasStatus: true },
	{ id: 14, label: "បណ្តាញអ៊ីនធើណេត", hasStatus: true },
	{ id: 15, label: "អាហារដ្ឋាន", hasStatus: true },
];

interface InfrastructureItemRowProps {
	item: InfrastructureItem;
	formData: Record<number, { availability?: number; status?: number }>;
	handleChange: (id: number, field: "availability" | "status", value: number) => void;
	resolvedTheme: ThemeMode;
	errors: Record<number, { availability?: boolean; status?: boolean }>;
}

const InfrastructureItemRow: React.FC<InfrastructureItemRowProps> = ({
	item,
	formData,
	handleChange,
	resolvedTheme,
	errors,
}) => {
	const data = formData[item.id] || {};
	const isDark = resolvedTheme === "dark";
	const hasAvailabilityError = errors[item.id]?.availability;
	const hasStatusError = errors[item.id]?.status;

	return (
		<Row align="middle" gutter={[16, 8]} style={{ padding: "8px 0" }}>
			<Col xs={24} sm={12} md={12} lg={10} xl={8}>
				<Typography.Text style={{ color: isDark ? "#e2e8f0" : undefined }}>
					{item.label}
				</Typography.Text>
			</Col>
			<Col xs={24} sm={12} md={12} lg={8} xl={8}>
				<div>
					<Typography.Text style={{ marginRight: 8 }}>មាន/គ្មាន:</Typography.Text>
					<Radio.Group
						value={data.availability}
						onChange={(e) => handleChange(item.id, "availability", e.target.value)}
					>
						<Radio value={1}>មាន</Radio>
						<Radio value={0}>គ្មាន</Radio>
					</Radio.Group>
					{hasAvailabilityError && (
						<div style={{ color: "#ff4d4f", fontSize: 12 }}>សូមជ្រើសរើស</div>
					)}
				</div>
			</Col>
			<Col xs={24} sm={24} md={24} lg={6} xl={8}>
				{item.hasStatus && (
					<div>
						<Typography.Text style={{ marginRight: 8 }}>ដំណើរការ:</Typography.Text>
						<Radio.Group
							value={data.status}
							onChange={(e) => handleChange(item.id, "status", e.target.value)}
							disabled={data.availability !== 1}
						>
							<Radio value={1}>ដំណើរការ</Radio>
							<Radio value={0}>មិនដំណើរការ</Radio>
						</Radio.Group>
						{hasStatusError && (
							<div style={{ color: "#ff4d4f", fontSize: 12 }}>សូមជ្រើសរើស</div>
						)}
					</div>
				)}
			</Col>
		</Row>
	);
};

export default InfrastructureItemRow;
