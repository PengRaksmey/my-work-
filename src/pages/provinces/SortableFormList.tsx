// import React, { useState } from "react";
// import { Form, Input, Button } from "antd";
// import { DndContext } from "@dnd-kit/core";
// import type { DragEndEvent } from "@dnd-kit/core";
// import { arrayMove, SortableContext, useSortable } from "@dnd-kit/sortable";
// import { CSS } from "@dnd-kit/utilities";

// interface FormItem {
//   id: string;
//   label: string;
// }

// const SortableFormItem = ({
//   id,
//   children,
// }: {
//   id: string;
//   children: React.ReactNode;
// }) => {
//   const { attributes, listeners, setNodeRef, transform, transition } =
//     useSortable({ id });

//   const style = {
//     transform: CSS.Transform.toString(transform),
//     transition,
//     marginBottom: 16,
//     display: "flex",
//     alignItems: "center",
//   };

//   return (
//     <div ref={setNodeRef} style={style} {...attributes}>
//       <div {...listeners} style={{ marginRight: 8, cursor: "grab" }}>
//         ≡ {/* Drag handle */}
//       </div>
//       {children}
//     </div>
//   );
// };

// const ProvincesPage = () => {
//   const [form] = Form.useForm();
//   const [items, setItems] = useState<FormItem[]>([
//     { id: "1", label: "Field 1" },
//     { id: "2", label: "Field 2" },
//     { id: "3", label: "Field 3" },
//   ]);

//   const onDragEnd = (event: DragEndEvent) => {
//     const { active, over } = event;
//     if (over && active.id !== over.id) {
//       setItems((items) => {
//         const oldIndex = items.findIndex((item) => item.id === active.id);
//         const newIndex = items.findIndex((item) => item.id === over.id);
//         return arrayMove(items, oldIndex, newIndex);
//       });
//     }
//   };

//   return (
//     <Form form={form} layout="vertical">
//       <DndContext onDragEnd={onDragEnd}>
//         <SortableContext items={items.map((item) => item.id)}>
//           {items.map((item) => (
//             <SortableFormItem key={item.id} id={item.id}>
//               <Form.Item name={item.id} label={item.label}>
//                 <Input />
//               </Form.Item>
//             </SortableFormItem>
//           ))}
//         </SortableContext>
//       </DndContext>
//       <Button type="primary" onClick={() => console.log(form.getFieldsValue())}>
//         Submit
//       </Button>
//     </Form>
//   );
// };

// export default ProvincesPage;

import React, { useState } from "react";
import { Form, Input, Button, Space } from "antd";
import { MenuOutlined, PlusOutlined, DeleteOutlined } from "@ant-design/icons";
import {
  DndContext,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import type { DragEndEvent } from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

interface FormItem {
  id: string;
  label: string;
}

const SortableItem = ({
  id,
  children,
  onRemove,
}: {
  id: string;
  children: React.ReactNode;
  onRemove: (id: string) => void;
}) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    display: "flex",
    alignItems: "center",
    marginBottom: 16,
    opacity: isDragging ? 0.5 : 1,
    background: isDragging ? "#fafafa" : "transparent",
    padding: isDragging ? "8px 16px" : 0,
    borderRadius: 4,
  };

  return (
    <div ref={setNodeRef} style={style}>
      <Space align="center" style={{ width: "100%" }}>
        <div
          {...attributes}
          {...listeners}
          style={{
            cursor: "grab",
            padding: "8px 4px",
            display: "flex",
            alignItems: "center",
          }}
        >
          <MenuOutlined style={{ color: "#999" }} />
        </div>
        <div style={{ flex: 1 }}>{children}</div>
        <Button
          icon={<DeleteOutlined />}
          type="text"
          danger
          onClick={() => onRemove(id)}
          style={{ opacity: 0.7 }}
        />
      </Space>
    </div>
  );
};

const SortableFormList = () => {
  const [form] = Form.useForm();
  const [items, setItems] = useState<FormItem[]>([
    { id: "1", label: "Item 1" },
    { id: "2", label: "Item 2" },
  ]);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  const onDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      setItems((items) => {
        const oldIndex = items.findIndex((item) => item.id === active.id);
        const newIndex = items.findIndex((item) => item.id === over.id);
        return arrayMove(items, oldIndex, newIndex);
      });
    }
  };

  const addItem = () => {
    const newId = Date.now().toString();
    setItems([...items, { id: newId, label: `Item ${items.length + 1}` }]);
  };

  const removeItem = (id: string) => {
    setItems(items.filter((item) => item.id !== id));
    // Also remove the field value from the form
    form.setFieldsValue({ [`field_${id}`]: undefined });
  };

  const onFinish = (values: Record<string, string>) => {
    const result = items.map((item) => ({
      id: item.id,
      label: item.label,
      value: values[`field_${item.id}`],
    }));
    console.log("Form submitted with:", result);
  };

  return (
    <Form
      form={form}
      onFinish={onFinish}
      style={{ maxWidth: 800, margin: "0 auto" }}
    >
      <DndContext sensors={sensors} onDragEnd={onDragEnd}>
        <SortableContext items={items} strategy={verticalListSortingStrategy}>
          {items.map((item) => (
            <SortableItem key={item.id} id={item.id} onRemove={removeItem}>
              <Form.Item
                name={`field_${item.id}`}
                label={item.label}
                rules={[{ required: true, message: "This field is required" }]}
                style={{ marginBottom: 0 }}
              >
                <Input placeholder={`Enter ${item.label.toLowerCase()}`} />
              </Form.Item>
            </SortableItem>
          ))}
        </SortableContext>
      </DndContext>

      <Form.Item>
        <Button
          type="dashed"
          onClick={addItem}
          block
          icon={<PlusOutlined />}
          style={{ marginBottom: 24 }}
        >
          Add Item
        </Button>
        <Space>
          <Button type="primary" htmlType="submit">
            Submit
          </Button>
          <Button onClick={() => form.resetFields()}>Reset</Button>
        </Space>
      </Form.Item>
    </Form>
  );
};

export default SortableFormList;
